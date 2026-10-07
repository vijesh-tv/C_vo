import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Appliance, ApplianceStatus } from './types/appliance';
import { UserSettings, ActivePage, SubPageKey } from './types/settings';
import {
  loadAppliances,
  saveAppliances,
  loadSettings,
  saveSettings,
} from './services/storage';
import { calculateApplianceStatus, getTodayOffsetString } from './services/statusEngine';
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

export default function App() {
  const [appliances, setAppliances] = useState<Appliance[]>(loadAppliances);
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeSubPage, setActiveSubPage] = useState<SubPageKey>('setup');
  const [previousPage, setPreviousPage] = useState<ActivePage>('home');
  const [selectedApplianceId, setSelectedApplianceId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(getReadNotificationIds);
  const [showGuestModal, setShowGuestModal] = useState(false);

  // Sync settings theme to documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.dataset.theme = settings.theme;
    }
  }, [settings.theme]);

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

  // Ensure 5 demo appliances are always loaded in demo mode
  useEffect(() => {
    if (appliances.length < 5) {
      setAppliances(INITIAL_APPLIANCES);
    }
  }, [appliances.length]);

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

  const handleMarkAllAsRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadNotifIds(allIds);
  };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectAppliance = (id: number) => {
    setSelectedApplianceId(id);
    setActivePage('detail');
  };

  const handleOpenAddForm = () => {
    setSelectedApplianceId(null);
    setActivePage('form');
  };

  const handleOpenSetupHealth = () => {
    setActiveSubPage('setup');
    setPreviousPage(activePage === 'profile' ? 'profile' : 'home');
    setActivePage('sub');
  };

  const handleNavigateSub = (key: SubPageKey) => {
    setActiveSubPage(key);
    setPreviousPage('profile');
    setActivePage('sub');
  };

  const handleSaveAppliance = (updated: Appliance, toastMsg: string) => {
    setAppliances((prev) => {
      const exists = prev.some((a) => a.id === updated.id);
      if (exists) {
        return prev.map((a) => (a.id === updated.id ? updated : a));
      }
      return [...prev, updated];
    });
    showToast(toastMsg);
    setActivePage('home');
  };

  const handleMarkServiced = (id: number) => {
    const today = getTodayOffsetString(0);
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const currentHistory = a.serviceHistory || [];
          return {
            ...a,
            ls: today,
            serviceHistory: [
              {
                id: `sh-${Date.now()}`,
                date: today,
                note: 'Marked serviced in app',
              },
              ...currentHistory,
            ],
          };
        }
        return a;
      })
    );
    showToast('Marked as serviced ✓');
  };

  const handleAddServiceRecord = (id: number, record: import('./types/appliance').ServiceRecord) => {
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const currentHistory = a.serviceHistory || [];
          const shouldUpdateLs = !a.ls || record.date >= a.ls;
          return {
            ...a,
            ls: shouldUpdateLs ? record.date : a.ls,
            serviceHistory: [record, ...currentHistory],
          };
        }
        return a;
      })
    );
  };

  const handleAddDocument = (id: number, fileName: string) => {
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const docs = a.docs || [];
          return {
            ...a,
            docs: [...docs, fileName],
          };
        }
        return a;
      })
    );
  };

  const handleResetData = () => {
    const onboardingSettings: UserSettings = {
      ...INITIAL_SETTINGS,
      isOnboarded: false,
      isGuest: false,
      userName: '',
      userEmail: '',
    };
    setAppliances(INITIAL_APPLIANCES);
    setSettings(onboardingSettings);
    saveAppliances(INITIAL_APPLIANCES);
    saveSettings(onboardingSettings);
    showToast('Reset back to onboarding screen ✓');
    setActivePage('home');
  };

  const handleOnboardComplete = (name: string, email: string) => {
    setSettings((prev) => ({
      ...prev,
      isOnboarded: true,
      isGuest: false,
      userName: name,
      userEmail: email,
    }));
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
    showToast('Continuing as Guest · Reminders disabled');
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
    showToast(`Profile saved! Reminders unlocked for ${name} ✓`);
  };

  const handleSignOut = () => {
    signOutUser().catch(() => {});
    const onboardingSettings: UserSettings = {
      ...INITIAL_SETTINGS,
      isOnboarded: false,
      isGuest: false,
      userName: '',
      userEmail: '',
    };
    setSettings(onboardingSettings);
    setAppliances(INITIAL_APPLIANCES);
    saveAppliances(INITIAL_APPLIANCES);
    saveSettings(onboardingSettings);
    setActivePage('home');
    showToast('Exited to onboarding screen');
  };

  const selectedAppliance = selectedApplianceId
    ? appliances.find((a) => a.id === selectedApplianceId) || null
    : null;

  // If user hasn't onboarded, display onboarding setup
  if (!settings.isOnboarded) {
    return (
      <div
        className="mx-auto min-h-screen w-full max-w-[440px] relative transition-colors duration-200 sm:border-x sm:shadow-[0_10px_40px_rgba(0,0,0,0.06)]"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--bd)',
        }}
      >
        <Toast message={toastMessage} />
        <OnboardingView
          onComplete={handleOnboardComplete}
          onContinueAsGuest={handleOnboardGuest}
          onShowToast={showToast}
        />
      </div>
    );
  }

  return (
    <div
      className="mx-auto min-h-screen w-full max-w-[440px] relative transition-colors duration-200 sm:border-x sm:shadow-[0_10px_40px_rgba(0,0,0,0.06)]"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--bd)',
      }}
    >
      {/* Toast popup */}
      <Toast message={toastMessage} />

      {/* Guest upgrade modal */}
      <GuestPromptModal
        isOpen={showGuestModal}
        onClose={() => setShowGuestModal(false)}
        onSaveProfile={handleSaveProfileFromGuest}
      />

      {/* Main View Router */}
      <main className="w-full min-h-screen">
        {activePage === 'home' && (
          <HomeDashboard
            appliances={appliances}
            statuses={statusMap}
            settings={settings}
            notifications={notifications}
            unreadCount={unreadCount}
            onOpenNotifications={() => setActivePage('notifications')}
            onSelectAppliance={handleSelectAppliance}
            onOpenSetup={handleOpenSetupHealth}
            onMarkNotificationRead={handleMarkAsRead}
            onMarkServiced={handleMarkServiced}
            onAddAppliance={handleOpenAddForm}
            onRestoreDemoAppliances={() => {
              setAppliances(INITIAL_APPLIANCES);
              saveAppliances(INITIAL_APPLIANCES);
              showToast('5 Demo Appliances Restored ✓');
            }}
            onPromptGuest={handlePromptGuest}
            onShowToast={showToast}
          />
        )}

        {activePage === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            onBack={() => setActivePage('home')}
            onSelectAppliance={handleSelectAppliance}
            onMarkServiced={handleMarkServiced}
            onOpenReminderSettings={() => {
              if (settings.isGuest) {
                handlePromptGuest();
              } else {
                setActiveSubPage('rem');
                setPreviousPage('notifications');
                setActivePage('sub');
              }
            }}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onShowToast={showToast}
          />
        )}

        {activePage === 'detail' && selectedAppliance && (
          <ApplianceDetail
            appliance={selectedAppliance}
            status={statusMap.get(selectedAppliance.id)!}
            onBack={() => setActivePage('home')}
            onEdit={() => setActivePage('form')}
            onMarkServiced={() => handleMarkServiced(selectedAppliance.id)}
            onAddServiceRecord={(rec) => handleAddServiceRecord(selectedAppliance.id, rec)}
            onAddDocument={(doc) => handleAddDocument(selectedAppliance.id, doc)}
            onShowToast={showToast}
          />
        )}

        {activePage === 'form' && (
          <ApplianceForm
            initialAppliance={selectedAppliance}
            existingAppliances={appliances}
            onSave={handleSaveAppliance}
            onCancel={() => {
              if (selectedApplianceId) {
                setActivePage('detail');
              } else {
                setActivePage('home');
              }
            }}
          />
        )}

        {activePage === 'profile' && (
          <ProfileView
            settings={settings}
            appliances={appliances}
            statuses={statusMap}
            onNavigateSub={handleNavigateSub}
            onPromptGuest={handlePromptGuest}
            onSignOut={handleSignOut}
            onResetData={handleResetData}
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
              setActivePage('form');
            }}
            onPromptGuest={handlePromptGuest}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Floating Bottom Nav */}
      <BottomNav
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
        onAddClick={handleOpenAddForm}
      />
    </div>
  );
}
