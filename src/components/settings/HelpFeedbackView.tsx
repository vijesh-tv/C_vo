import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Wrench,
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
}

export const HelpFeedbackView: React.FC<HelpFeedbackViewProps> = ({
  settings,
}) => {
  // Feedback form state
  const [feedbackType, setFeedbackType] = useState<'feature' | 'bug' | 'question' | 'other'>('feature');
  const [feedbackText, setFeedbackText] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Updated steps aligning with recent features (Add service details, upload bill button, 5 system statuses)
  const howToUseSteps = [
    {
      icon: <FileText className="h-5 w-5 text-slate-800 dark:text-slate-200" strokeWidth={1.8} />,
      title: '1. Add Appliances & Upload Bills',
      desc: 'Tap (+) to add appliances. Upload invoices or bills using the primary Upload button. In this demo only the file name is saved, not the file itself.',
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
      a: 'Each appliance shows one status, the most pressing first. Overdue: the service date has passed. Due soon: a service is due or the warranty ends within 30 days. Incomplete: the purchase date or warranty period is missing. Expired: the warranty has ended. All good: covered, with nothing due.',
    },
    {
      q: 'How do I log a completed service?',
      a: 'Open the appliance page and tap the sticky "Add service details" button at the bottom. Select the service date, add a note if you like, and save.',
    },
    {
      q: 'Where are my uploaded warranty invoices stored?',
      a: "This demo saves only the file name against the appliance, on this device. The file itself isn't uploaded or stored, so keep your original.",
    },
  ];

  return (
    <div className="space-y-6 px-5 max-w-md mx-auto">
      {/* How to Use Section */}
      <section className="space-y-2.5">
        <div className="px-1 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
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
                <b className="block text-body font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
                  {step.title}
                </b>
                <p className="mt-1 text-caption font-medium text-slate-600 dark:text-[#A6AFC8] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-2.5">
        <div className="px-1 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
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
                  <span className="text-small font-bold text-slate-900 dark:text-[#F0F3FA] pr-3">
                    {faq.q}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400 dark:text-[#A6AFC8] flex-none" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400 dark:text-[#A6AFC8] flex-none" />
                  )}
                </button>
                {isExpanded && (
                  <div className="px-4.5 pb-4 pt-1 text-caption font-medium text-slate-600 dark:text-[#A6AFC8] leading-relaxed bg-[#F8F7F4]/60 dark:bg-[#11162A]">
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
        <div className="px-1 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Send Feedback & Suggestions</span>
        </div>

        <div
          className="rounded-[28px] p-5.5 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <p className="text-small leading-relaxed text-slate-600 dark:text-[#A6AFC8]">
                Feedback can't be sent in this demo yet.
              </p>

              {/* Category Pills */}
              <div>
                <label className="mb-2 block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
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
                        className={`rounded-[14px] py-2.5 px-3 text-left text-caption font-bold transition-all cursor-pointer border ${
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

              {/* Only when there is an email to show */}
              {settings.userEmail && (
              <div className="space-y-1.5">
                <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Your Account Email
                </label>
                <input
                  type="email"
                  disabled
                  value={settings.userEmail}
                  className="h-[46px] w-full rounded-[16px] border px-3.5 text-small font-medium opacity-65 cursor-not-allowed bg-slate-100/90 dark:bg-[#11162A]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C9D0E8]"
                />
              </div>
              )}

              {/* Message Textarea */}
              <div className="space-y-1.5">
                <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Message Details <span className="text-[#FFA39B]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share your thoughts, feature ideas, or any issues you encountered..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full rounded-[16px] border p-3.5 text-small font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 resize-none bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                />
              </div>

              {/* Always inactive: there is nowhere to send feedback in this demo */}
              <button
                type="submit"
                disabled
                className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full font-bold text-body tracking-tight transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100 bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
              >
                <Send className="h-4 w-4" />
                <span>Submit feedback</span>
              </button>
            </form>
        </div>
      </section>
    </div>
  );
};
