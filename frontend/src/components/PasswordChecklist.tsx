import React from 'react';
import { Check, Circle } from 'lucide-react';
import { getPasswordRules } from '../utils/passwordValidation';

interface PasswordChecklistProps {
  password: string;
}

export const PasswordChecklist: React.FC<PasswordChecklistProps> = ({ password }) => {
  const rules = getPasswordRules(password);

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5 text-[11px]">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={`flex items-center gap-1.5 transition-colors ${
            rule.met ? 'text-emerald-600 font-semibold' : 'text-slate-400'
          }`}
        >
          {rule.met ? (
            <Check className="w-3.5 h-3.5 flex-shrink-0" />
          ) : (
            <Circle className="w-3 h-3 flex-shrink-0" />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
};
