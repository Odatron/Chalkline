import React from 'react';
import { Check } from 'lucide-react';

interface StudioStepBarProps {
  currentStep: 1 | 2 | 3;
  labels: [string, string, string];
}

export const StudioStepBar: React.FC<StudioStepBarProps> = ({
  currentStep,
  labels,
}) => {
  return (
    <ol
      aria-label="Workflow progress"
      className="grid grid-cols-1 gap-3 rounded-xl border border-[#E4DDD0] bg-white px-5 py-3.5 sm:grid-cols-3"
    >
      {labels.map((label, index) => {
        const stepNum = (index + 1) as 1 | 2 | 3;
        const isDone = currentStep > stepNum;
        const isActive = currentStep === stepNum;
        return (
          <li
            key={label}
            className={`flex items-center gap-3 ${
              index > 0 ? 'sm:border-l sm:border-[#E4DDD0] sm:pl-4' : ''
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-medium tabular-nums transition-colors ${
                isDone
                  ? 'bg-[#2D6A54] text-white'
                  : isActive
                  ? 'border border-[#2D6A54] bg-[#EBF3EF] text-[#235342]'
                  : 'border border-[#E4DDD0] bg-[#FAF8F4] text-[#5A6570]'
              }`}
            >
              {isDone ? <Check className="h-3.5 w-3.5" /> : `0${stepNum}`}
            </span>
            <div className="min-w-0">
              <p
                className={`truncate text-xs font-semibold ${
                  isActive || isDone ? 'text-[#1C242B]' : 'text-[#5A6570]'
                }`}
              >
                {label}
              </p>
              <p className="text-[11px] text-[#5A6570]">
                {isDone ? 'Complete' : isActive ? 'Current step' : 'Up next'}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
