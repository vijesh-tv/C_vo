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
  AlertTriangle,
  Clock,
  Check,
  Info,
} from 'lucide-react';
import { UserSettings } from '../../types/settings';

interface HelpFeedbackViewProps {
  settings: UserSettings;
  onShowToast: (msg: string) => void;
}

export const HelpFeedbackView: React.FC<HelpFeedbackViewProps> = ({
  settings,
  onShowToast,
}) => {
  // Feedback form state
  const [feedbackType, setFeedbackType] = useState<'feature' | 'bug' | 'question' | 'other'>('feature');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const isFormValid = feedbackText.trim().length > 0;

  // Updated steps aligning with recent features (Add service details, upload bill button, 5 system statuses)
  const howToUseSteps = [
    {
      icon: <FileText className="h-5 w-5 text-slate-800 dark:text-slate-200" strokeWidth={1.8} />,
      title: '1. Add Appliances & Upload Bills',
      desc: 'Tap (+) to add appliances. Upload invoices or bills using the primary Upload button. Coverly keeps receipts secure in your Document Vault for future warranty claims.',
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400" strokeWidth={1.8} />,
      title: '2. Five System Statuses',
      desc: 'Track device status at a glance: Overdue (service date passed), Due soon (warranty/service within 30 days), Expired (warranty ended), Incomplete (missing date), and All good.',
    },
    {
      icon: <Wrench className="h-5 w-5 text-amber-700 dark:text-amber-400" strokeWidth={1.8} />,
      title: '3. Add Service Details',
      desc: 'Use the sticky "Add service details" button to pick a date and optional notes. The full service history stays permanently open and accessible on each appliance.',
    },
    {
      icon: <Bell className="h-5 w-5 text-slate-700 dark:text-slate-300" strokeWidth={1.8} />,
      title: '4. Alerts & Reminders',
      desc: 'Configure alert lead times (e.g. 30 and 7 days before expiry) and optional quiet hours to stay on top of upcoming warranty windows and servicing.',
    },
  ];

  const faqs = [
    {
      q: 'What do the 5 statuses mean?',
      a: 'Overdue means a scheduled service date has passed. Due soon alerts you within 30 days of warranty expiration or service. Expired indicates warranty has ended with no overdue service. Incomplete means purchase date or warranty duration is missing. All good means everything is up to date.',
    },
    {
      q: 'How do I log a completed service?',
      a: 'Open the appliance page and tap the sticky "Add service details" button at the bottom. Select the service date, add any optional technician or cost notes, and save.',
    },
    {
      q: 'Where are my uploaded warranty invoices stored?',
      a: 'Uploaded PDF documents and receipt images are attached directly to each appliance record and previewable under the Documents section anytime.',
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
    }, 600);
  };

  return (
    <div className="space-y-6 px-5 max-w-md mx-auto">
      {/* How to Use Section */}
      <section className="space-y-2.5">
        <div className="px-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
          <HelpCircle className="h-3.5 w-3.5" strokeWidth={2} />
          <span>How Coverly Works</span>
        </div>

        <div
          className="rounded-[28px] overflow-hidden divide-y divide-black/5 dark:divide-white/[0.07] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          {howToUseSteps.map((step, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3.5 p-4.5 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.02]"
            >
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent shadow-inner mt-0.5">
                {step.icon}
              </div>
              <div className="min-w-0 flex-1">
                <b className="block text-[14px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
                  {step.title}
                </b>
                <p className="mt-1 text-[12px] font-medium text-slate-600 dark:text-[#A6AFC8] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-2.5">
        <div className="px-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
          <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-[#A6AFC8]" strokeWidth={2} />
          <span>Quick Answers</span>
        </div>

        <div
          className="rounded-[28px] overflow-hidden divide-y divide-black/5 dark:divide-white/[0.07] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <div key={idx} className="transition-colors">
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  className="w-full flex items-center justify-between p-4.5 text-left cursor-pointer hover:bg-black/[0.015] dark:hover:bg-white/[0.02]"
                >
                  <span className="text-[13.5px] font-bold text-slate-900 dark:text-[#F0F3FA] pr-3">
                    {faq.q}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400 dark:text-[#A6AFC8] flex-none" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400 dark:text-[#A6AFC8] flex-none" />
                  )}
                </button>
                {isExpanded && (
                  <div className="px-4.5 pb-4 pt-1 text-[12px] font-medium text-slate-600 dark:text-[#A6AFC8] leading-relaxed bg-[#F8F7F4]/60 dark:bg-[#11162A]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Feedback & Support Form Section */}
      <section className="space-y-2.5">
        <div className="px-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Send Feedback & Suggestions</span>
        </div>

        <div
          className="rounded-[28px] p-5.5 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          {isSubmitted ? (
            <div className="text-center py-6 px-2">
              <div className="mx-auto mb-3 flex h-13 w-13 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-[rgba(120,214,160,.14)] dark:text-[#86DBA8] border border-emerald-200/80 dark:border-transparent shadow-sm">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-[#F0F3FA]">
                Thank you, {settings.userName}!
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600 dark:text-[#A6AFC8] font-medium">
                Your feedback has been logged. Our engineering team reviews every note. If needed, we will follow up with you at <b className="text-slate-800 dark:text-[#F0F3FA]">{settings.userEmail}</b>.
              </p>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-full text-[13px] font-bold text-[#1F2A44] dark:text-[#0D111E] bg-[#EAE7DF] dark:bg-[#B4C2FF] border border-[#DEDACF] dark:border-transparent hover:bg-[#E2DFD6] dark:hover:bg-[#C2CEFF] transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              {/* Category Pills */}
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Feedback Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'feature', label: 'Feature request' },
                    { key: 'bug', label: 'Report an issue' },
                    { key: 'question', label: 'How-to question' },
                    { key: 'other', label: 'General thought' },
                  ].map((cat) => {
                    const isSelected = feedbackType === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setFeedbackType(cat.key as typeof feedbackType)}
                        className={`rounded-[14px] py-2.5 px-3 text-left text-[12px] font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-[#1F2A44] text-white border-[#1F2A44] dark:bg-[#B4C2FF] dark:text-[#0D111E] dark:border-[#B4C2FF] shadow-sm'
                            : 'bg-white/80 dark:bg-[#11162A] text-slate-700 dark:text-[#C9D0E8] border-slate-200/90 dark:border-white/10 hover:bg-white dark:hover:bg-[#1C223A]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* User Email Readonly display */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Your Account Email
                </label>
                <input
                  type="email"
                  disabled
                  value={settings.userEmail}
                  className="h-[46px] w-full rounded-[16px] border px-3.5 text-[13.5px] font-medium opacity-65 cursor-not-allowed bg-slate-100/90 dark:bg-[#11162A]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C9D0E8]"
                />
              </div>

              {/* Message Textarea */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Message Details <span className="text-[#FFA39B]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share your thoughts, feature ideas, or any issues you encountered..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full rounded-[16px] border p-3.5 text-[13.5px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 resize-none bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                />
              </div>

              {/* Submit CTA - Inactive until mandatory fields are filled */}
              <button
                type="submit"
                disabled={isSubmitting || !isFormValid}
                className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full font-bold text-[14.5px] tracking-tight transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100 bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
              >
                <Send className="h-4 w-4" />
                <span>{isSubmitting ? 'Sending...' : 'Submit feedback'}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
