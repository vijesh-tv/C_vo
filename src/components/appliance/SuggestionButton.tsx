import React from 'react';
import { Lightbulb } from 'lucide-react';
import { describeSuggestion, SmartSuggestion } from '../../services/statusEngine';

/** Fills in the usual warranty and service months for this kind of appliance. */
export const SuggestionButton: React.FC<{ suggestion: SmartSuggestion; onClick: () => void }> = ({ suggestion, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="mt-2.5 flex min-h-12 w-full items-center gap-2.5 rounded-[14px] bg-fill-strong px-4 py-2.5 text-left text-small font-medium text-ink transition active:scale-[0.99]"
  >
    <Lightbulb className="h-5 w-5 flex-none text-link" strokeWidth={2} />
    {describeSuggestion(suggestion)}
  </button>
);
