import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Appliance, ApplianceStatus, ServiceRecord } from './types/appliance';
import { UserSettings, ActivePage, SubPageKey } from './types/settings';
import {
  loadAppliances,
  saveAppliances,
  loadSettings,
  saveSettings,
} from './services/storage';
import { calculateApplianceStatus, getTodayOffsetString, formatDate } from './services/statusEngine';
import { BottomNav } from './components/layout/BottomNav';
import { Toast } from './components/layout/Toast';
import { HomeDashboard } from './components/dashboard/HomeDashboard';
import { ApplianceForm } from './components/appliance/ApplianceForm';
import { ApplianceDetail } from './components/appliance/ApplianceDetail';
import { ProfileView } from './components/settings/ProfileView';
import { SubSettingsView } from './components/settings/SubSettingsView';
import { NotificationsView } from './components/notifications/NotificationsView';
import { OnboardingView } from './components/onboarding/OnboardingView';
import { GuestPromptModal } from './components/common/GuestPromptModal';
import { INITIAL_APPLIANCES, INITIAL_SETTINGS } from './services/storage';
import {
  getReadNotificationIds,
  saveReadNotificationIds,
  generateNotifications,
} from './services/notificationEngine';
import { signOutUser } from './services/firebase';

/** Adds a service, newest first, and keeps "last serviced" on the latest date even if an older one is logged. */
function withServiceRecord(a: Appliance, record: ServiceRecord): Appliance {
  const serviceHistory = [record, ...(a.serviceHistory || [])].sort((x, y) => y.date.localeCompare(x.date));
  return { ...a, serviceHistory, ls: serviceHistory[0].date };
}

export default function App() {
  const [appliances, setAppliances] = useState<Appliance[]>(loadAppliances);
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [activePage, setActivePage] = useState<ActivePage>('login');
  const [activeSubPage, setActiveSubPage] = useState<SubPageKey>('setup');
  const [previousPage, setPreviousPage] = useState<ActivePage>('home');
  // Where Back leads, so it returns to the screen the person came from
  const [detailReturn, setDetailReturn] = useState<ActivePage>('home');
  const [formReturn, setFormReturn] = useState<ActivePage>('home');
  const [selectedApplianceId, setSelectedApplianceId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastUndo, setToastUndo] = useState<(() => void) | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(getReadNotificationIds);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<Set<string>>(new Set());
  const [showGuestModal, setShowGuestModal] = useState(false);

  // Sync settings theme to documentElement (both class 'dark' and data-theme)
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (isDark: boolean, mode: 'system' | 'light' | 'dark') => {
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      if (mode === 'system') {
        root.removeAttribute('data-theme');
      } else {
        root.dataset.theme = mode;
      }
    };

    if (settings.theme === 'dark') {
      applyTheme(true, 'dark');
    } else if (settings.theme === 'light') {
      applyTheme(false, 'light');
    } else {
      // system mode
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mq.matches, 'system');

      const listener = (e: MediaQueryListEvent) => {
        applyTheme(e.matches, 'system');
      };
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, [settings.theme]);

  // Every screen opens at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  // Save changes to localStorage
  useEffect(() => {
    saveAppliances(appliances);
  }, [appliances]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveReadNotificationIds(readNotifIds);
  }, [readNotifIds]);

  // Compute status map for all appliances
  const statusMap = useMemo(() => {
    const map = new Map<number, ApplianceStatus>();
    appliances.forEach((a) => {
      map.set(Number(a.id), calculateApplianceStatus(a));
    });
    return map;
  }, [appliances]);

  // Compute dynamic notifications
  const notifications = useMemo(() => {
    return generateNotifications(appliances, statusMap, readNotifIds);
  }, [appliances, statusMap, readNotifIds]);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.isRead).length;
  }, [notifications]);

  const handleMarkAsRead = (id: string) => {
    setReadNotifIds((prev) => new Set([...prev, id]));
  };

  const handleDismissNotification = (id: string) => {
    setDismissedNotifIds((prev) => new Set([...prev, id]));
    setReadNotifIds((prev) => new Set([...prev, id]));
  };

  const handleMarkAllAsRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadNotifIds(allIds);
  };

  const showToast = useCallback((msg: string, onUndo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToastMessage(msg);
    setToastUndo(() => onUndo ?? null);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), onUndo ? 6000 : 2800);
  }, []);

  const handleSelectAppliance = (id: number) => {
    setSelectedApplianceId(id);
    setDetailReturn(activePage === 'notifications' ? 'notifications' : 'home');
    setActivePage('detail');
  };

  const handleOpenAddForm = () => {
    setSelectedApplianceId(null);
    setFormReturn(activePage);
    setActivePage('form');
  };

  const handleNavigateSub = (key: SubPageKey) => {
    setActiveSubPage(key);
    setPreviousPage('profile');
    setActivePage('sub');
  };

  const handleSaveAppliance = (updated: Appliance, toastMsg: string) => {
    const isEdit = appliances.some((a) => a.id === updated.id);
    setAppliances((prev) => {
      const exists = prev.some((a) => a.id === updated.id);
      if (exists) {
        return prev.map((a) => (a.id === updated.id ? updated : a));
      }
      return [...prev, updated];
    });
    showToast(toastMsg);
    setActivePage(isEdit ? formReturn : 'home');
  };

  const handleMarkServiced = (id: number, customDate?: string, note?: string) => {
    const before = appliances.find((a) => a.id === id);
    if (!before) return;
    const date = customDate || getTodayOffsetString(0);
    const record: ServiceRecord = { id: `sh-${Date.now()}`, date, note: note?.trim() || 'Routine service' };
    setAppliances((prev) => prev.map((a) => (a.id === id ? withServiceRecord(a, record) : a)));
    showToast(`Service on ${formatDate(date)} saved ✓`, () => {
      // Take back only this service, so anything changed since is kept
      setAppliances((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, ls: before.ls, serviceHistory: (a.serviceHistory || []).filter((r) => r.id !== record.id) }
            : a
        )
      );
      showToast('Service removed');
    });
  };

  const handleAddServiceRecord = (id: number, record: ServiceRecord) => {
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return withServiceRecord(a, record);
        }
        return a;
      })
    );
  };

  const handleDeleteAppliance = (id: number) => {
    const index = appliances.findIndex((a) => a.id === id);
    if (index < 0) return;
    const removed = appliances[index];
    setAppliances((prev) => prev.filter((a) => a.id !== id));
    setSelectedApplianceId(null);
    setActivePage(detailReturn);
    showToast(`${removed.n} deleted`, () => {
      setAppliances((prev) =>
        prev.some((a) => a.id === id) ? prev : [...prev.slice(0, index), removed, ...prev.slice(index)]
      );
      showToast(`${removed.n} is back`);
    });
  };

  const handleAddDocument = (id: number, fileName: string) => {
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const docs = a.docs || [];
          return {
            ...a,
            docs: docs.includes(fileName) ? docs : [...docs, fileName],
          };
        }
        return a;
      })
    );
  };

  const handleRemoveDocument = (id: number, fileName: string) => {
    setAppliances((prev) =>
      prev.map((a) => (a.id === id ? { ...a, docs: (a.docs || []).filter((d) => d !== fileName) } : a))
    );
  };

  const handleResetData = () => {
    const resetSettings: UserSettings = { ...INITIAL_SETTINGS, theme: settings.theme };
    setAppliances([]);
    setSettings(resetSettings);
    saveAppliances([]);
    saveSettings(resetSettings);
    setDismissedNotifIds(new Set());
    setReadNotifIds(new Set());
    saveReadNotificationIds(new Set());
    showToast('All data deleted from this device ✓');
    setActivePage('login');
  };

  const handleOnboardComplete = (name: string, email: string) => {
    setSettings((prev) => ({
      ...prev,
      isOnboarded: true,
      isGuest: false,
      userName: name,
      userEmail: email,
    }));
    setDismissedNotifIds(new Set());
    setReadNotifIds(new Set());
    saveReadNotificationIds(new Set());
    showToast(`Welcome, ${name}! 👋`);
  };

  const handleOnboardGuest = () => {
    setSettings((prev) => ({
      ...prev,
      isOnboarded: true,
      isGuest: true,
      userName: 'Guest',
      userEmail: '',
    }));
    setDismissedNotifIds(new Set());
    setReadNotifIds(new Set());
    saveReadNotificationIds(new Set());
    showToast('Continuing as Guest · Alerts ready');
  };

  const handlePromptGuest = () => {
    setShowGuestModal(true);
  };

  const handleSaveProfileFromGuest = (name: string, email: string) => {
    setSettings((prev) => ({
      ...prev,
      isGuest: false,
      userName: name,
      userEmail: email,
    }));
    showToast(`Profile saved on this device, ${name} ✓`);
  };

  const handleSignOut = () => {
    signOutUser().catch(() => {});
    if (!settings.isGuest) {
      setSettings((prev) => ({ ...prev, isGuest: true, userName: 'Guest', userEmail: '' }));
      showToast('Signed out. Your appliances are still on this device');
    }
    setActivePage('login');
  };

  const selectedAppliance = selectedApplianceId
    ? appliances.find((a) => a.id === selectedApplianceId) || null
    : null;

  return (
    <div
      className="mx-auto min-h-screen w-full max-w-[440px] relative transition-colors duration-200 sm:border-x sm:shadow-[0_10px_40px_rgba(0,0,0,0.06)]"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--bd)',
      }}
    >
      {/* Toast popup */}
      <Toast message={toastMessage} onUndo={toastUndo} />

      {/* Main View Router */}
      <main className="w-full min-h-screen">
        {activePage === 'home' && (
          <HomeDashboard
            appliances={appliances}
            statuses={statusMap}
            settings={settings}
            unreadCount={unreadCount}
            onOpenNotifications={() => setActivePage('notifications')}
            onSelectAppliance={handleSelectAppliance}
            onMarkServiced={handleMarkServiced}
            onAddAppliance={handleOpenAddForm}
            onRestoreDemoAppliances={() => {
              setAppliances(INITIAL_APPLIANCES);
              saveAppliances(INITIAL_APPLIANCES);
              setDismissedNotifIds(new Set());
              setReadNotifIds(new Set());
              saveReadNotificationIds(new Set());
              showToast('Sample appliances added ✓');
            }}
          />
        )}

        {activePage === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            onBack={() => setActivePage('home')}
            onSelectAppliance={handleSelectAppliance}
            onMarkServiced={handleMarkServiced}
            onOpenReminderSettings={() => {
              setActiveSubPage('rem');
              setPreviousPage('notifications');
              setActivePage('sub');
            }}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            dismissedIds={dismissedNotifIds}
            onDismissNotification={handleDismissNotification}
            onShowToast={showToast}
          />
        )}

        {activePage === 'detail' && selectedAppliance && (
          <ApplianceDetail
            appliance={selectedAppliance}
            status={statusMap.get(selectedAppliance.id)!}
            onBack={() => setActivePage(detailReturn)}
            onEdit={() => {
              setFormReturn('detail');
              setActivePage('form');
            }}
            onMarkServiced={(customDate?: string, note?: string) => handleMarkServiced(selectedAppliance.id, customDate, note)}
            onAddServiceRecord={(rec) => handleAddServiceRecord(selectedAppliance.id, rec)}
            onAddDocument={(doc) => handleAddDocument(selectedAppliance.id, doc)}
            onDelete={() => handleDeleteAppliance(selectedAppliance.id)}
            onRemoveDocument={(doc) => handleRemoveDocument(selectedAppliance.id, doc)}
            onShowToast={showToast}
          />
        )}

        {activePage === 'form' && (
          <ApplianceForm
            initialAppliance={selectedAppliance}
            existingAppliances={appliances}
            onSave={handleSaveAppliance}
            onCancel={() => setActivePage(formReturn)}
          />
        )}

        {activePage === 'profile' && (
          <ProfileView
            settings={settings}
            appliances={appliances}
            statuses={statusMap}
            onNavigateSub={handleNavigateSub}
            onUpdateSettings={(updater) => setSettings(updater)}
            onPromptGuest={handlePromptGuest}
            onSignOut={handleSignOut}
            onResetData={handleResetData}
            onShowToast={showToast}
          />
        )}

        {activePage === 'login' && (
          <OnboardingView
            onComplete={() => {
              showToast('Account registration & cloud login are disabled in Guest Mode');
            }}
            onContinueAsGuest={() => {
              setActivePage('home');
              showToast(settings.isGuest ? 'Continuing as Guest' : `Welcome back, ${settings.userName}`);
            }}
            onShowToast={showToast}
          />
        )}

        {activePage === 'sub' && (
          <SubSettingsView
            subKey={activeSubPage}
            settings={settings}
            appliances={appliances}
            statuses={statusMap}
            onUpdateSettings={(updater) => setSettings(updater)}
            onBack={() => setActivePage(previousPage)}
            onSelectIncompleteAppliance={(id) => {
              setSelectedApplianceId(id);
              setFormReturn('sub');
              setActivePage('form');
            }}
            onPromptGuest={handlePromptGuest}
            onShowToast={showToast}
          />
        )}
      </main>

      <GuestPromptModal
        isOpen={showGuestModal}
        onClose={() => setShowGuestModal(false)}
        onSaveProfile={handleSaveProfileFromGuest}
      />

      {/* Floating Bottom Nav - Only on main top-level pages (Home, Profile), hidden on inner pages */}
      {(activePage === 'home' || activePage === 'profile') && (
        <BottomNav
          activePage={activePage}
          onNavigate={(page) => setActivePage(page)}
          onAddClick={handleOpenAddForm}
        />
      )}
    </div>
  );
}
