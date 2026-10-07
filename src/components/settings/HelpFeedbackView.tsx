import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Wrench,
  CheckCircle2,
  Bell,
  Send,
  HelpCircle,
  MessageSquare,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { UserSettings } from '../../types/settings';
import { ListRow } from '../common/ListRow';
import { InputField } from '../common/InputField';

interface HelpFeedbackViewProps {
  settings: UserSettings;
  onShowToast: (msg: string) => void;
}

export const HelpFeedbackView: React.FC<HelpFeedbackViewProps> = ({
  settings,
  onShowToast,
}) => {
  // Feedback form state
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'question' | 'other'>('feature');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const howToUseSteps = [
    {
      icon: <FileText className="h-5 w-5" style={{ color: 'var(--ac)' }} />,
      title: '1. Add Appliances & Upload Bills',
      desc: 'Use the floating (+) button to add your appliances. Upload invoices or take photos of receipts. Coverly keeps them stored in your secure Document Vault for warranty claims.',
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-emerald-500" />,
      title: '2. Track Warranties & Expirations',
      desc: 'See live countdowns for all appliances. Green indicates active coverage, yellow warns you when warranty ends in ≤ 30 days, and red alerts you when expired.',
    },
    {
      icon: <Wrench className="h-5 w-5 text-amber-500" />,
      title: '3. Service Schedules & History',
      desc: 'Appliances like ACs and water purifiers need periodic maintenance. Set service intervals and tap "Mark serviced today" to reset the countdown.',
    },
    {
      icon: <CheckCircle2 className="h-5 w-5 text-blue-500" />,
      title: '4. Expand Service History Log',
      desc: 'Tap "view history" on any appliance detail page to log maintenance dates, technician names, and repair costs for future reference.',
    },
    {
      icon: <Bell className="h-5 w-5 text-indigo-500" />,
      title: '5. Automated Reminders & Calendar',
      desc: 'Configure alert schedules in Reminders (e.g. 30 and 7 days before expiry) and toggle Google Calendar sync to get all-day deadline events.',
    },
  ];

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFeedbackText('');
      onShowToast('Feedback sent successfully! Thank you ✓');
    }, 700);
  };

  return (
    <div className="space-y-5 px-5">
      {/* How to Use Section */}
      <section>
        <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          <HelpCircle className="h-3.5 w-3.5" />
          <span>How to use Coverly</span>
        </div>

        <div
          className="overflow-hidden rounded-2xl"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
          }}
        >
          {howToUseSteps.map((step, idx) => (
            <ListRow
              key={idx}
              icon={step.icon}
              title={step.title}
              subtitle={step.desc}
              isLast={idx === howToUseSteps.length - 1}
            />
          ))}
        </div>
      </section>

      {/* Feedback & Support Section */}
      <section>
        <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Send feedback & support request</span>
        </div>

        <div
          className="overflow-hidden rounded-2xl p-5"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
          }}
        >
          {isSubmitted ? (
            <div className="text-center py-4">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
                Thank you, {settings.userName}!
              </h3>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--t2)' }}>
                Your feedback and support request has been logged. Our product engineering team reviews every submission. We will follow up at <b>{settings.userEmail}</b> if needed.
              </p>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="mt-4 text-xs font-semibold cursor-pointer underline"
                style={{ color: 'var(--ac)' }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitFeedback} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
                  Request Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'feature', label: '💡 Feature request' },
                    { key: 'bug', label: '🐞 Report an issue' },
                    { key: 'question', label: '❓ How-to question' },
                    { key: 'other', label: '💬 General feedback' },
                  ].map((cat) => {
                    const selected = feedbackType === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setFeedbackType(cat.key as typeof feedbackType)}
                        className="rounded-lg py-2 px-2 text-left text-[11px] font-semibold border transition-all cursor-pointer truncate"
                        style={{
                          backgroundColor: selected ? 'var(--acb)' : 'var(--sf)',
                          borderColor: selected ? 'var(--ac)' : 'var(--bd)',
                          color: selected ? 'var(--ac)' : 'var(--t2)',
                        }}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <InputField
                label="Your Email"
                type="email"
                disabled
                value={settings.userEmail}
                className="opacity-75"
              />

              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
                  Message & Details <span style={{ color: 'var(--r)' }}>*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your issue, feature suggestion, or appliance question..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full rounded-lg border p-3 text-[13px] font-medium transition-colors focus:outline-none resize-none"
                  style={{
                    backgroundColor: 'var(--sf)',
                    borderColor: 'var(--bd)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !feedbackText.trim()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: 'var(--btn)' }}
              >
                <Send className="h-3.5 w-3.5" />
                {isSubmitting ? 'Sending...' : 'Send feedback & request'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
