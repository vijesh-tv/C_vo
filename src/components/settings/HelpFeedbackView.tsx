import React, { useState } from 'react';
import { Bell, ChevronDown, FileText, Send, ShieldCheck, Wrench } from 'lucide-react';
import { UserSettings } from '../../types/settings';
import { Button } from '../common/Button';
import { InputField, TextAreaField } from '../common/InputField';

const FEEDBACK_TYPES = [
  { key: 'feature', label: 'Feature request' },
  { key: 'bug', label: 'Report an issue' },
  { key: 'question', label: 'How-to question' },
  { key: 'other', label: 'General thought' },
] as const;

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
      icon: FileText,
      title: '1. Add Appliances & Upload Bills',
      desc: 'Tap (+) to add appliances. Upload invoices or bills using the primary Upload button. In this demo only the file name is saved, not the file itself.',
    },
    {
      icon: ShieldCheck,
      title: '2. Five System Statuses',
      desc: 'Track device status at a glance: Overdue (service date passed), Due soon (warranty/service within 30 days), Expired (warranty ended), Incomplete (missing date), and All good.',
    },
    {
      icon: Wrench,
      title: '3. Add Service Details',
      desc: 'Use the sticky "Add service details" button to pick a date and optional notes. The full service history stays permanently open and accessible on each appliance.',
    },
    {
      icon: Bell,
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
    <div className="space-y-9">
      <section>
        <h2 className="mb-4 text-title font-bold text-ink">How Coverly works</h2>
        <ol className="space-y-5">
          {howToUseSteps.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-field text-peri">
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-body font-semibold leading-snug text-ink">{title}</h3>
                <p className="mt-1 text-small leading-relaxed text-muted">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-2.5 text-title font-bold text-ink">Quick answers</h2>
        <div className="divide-y divide-line overflow-hidden rounded-[20px] bg-fill">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-body font-semibold leading-snug text-ink"
                >
                  {faq.q}
                  <ChevronDown
                    className={`h-5 w-5 flex-none text-faint transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    strokeWidth={2.2}
                  />
                </button>
                {isExpanded && <p className="animate-fade px-4 pb-4 text-small leading-relaxed text-muted">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-title font-bold text-ink">Send feedback & suggestions</h2>
        <p className="mb-4 text-small text-muted">Feedback can't be sent in this demo yet.</p>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <div role="group" aria-labelledby="feedback-category">
            <p id="feedback-category" className="mb-1.5 text-small font-semibold text-ink">
              Feedback category
            </p>
            <div className="grid grid-cols-2 gap-2">
              {FEEDBACK_TYPES.map((cat) => {
                const isSelected = feedbackType === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFeedbackType(cat.key)}
                    className={`h-12 rounded-[14px] border-2 px-3.5 text-left text-small font-semibold transition-colors ${
                      isSelected ? 'border-link bg-fill-strong text-ink' : 'border-transparent bg-fill text-muted hover:text-ink'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Only when there is an email to show */}
          {settings.userEmail && <InputField label="Your account email" type="email" disabled value={settings.userEmail} />}

          <TextAreaField
            label="Message details"
            required
            rows={4}
            placeholder="Share your thoughts, feature ideas, or any issues you encountered..."
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />

          {/* Always inactive: there is nowhere to send feedback in this demo */}
          <Button type="submit" disabled>
            <Send className="h-5 w-5" strokeWidth={2} />
            Submit feedback
          </Button>
        </form>
      </section>
    </div>
  );
};
