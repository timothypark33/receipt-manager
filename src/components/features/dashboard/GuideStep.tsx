import type { ReactNode } from "react";

interface GuideStepProps {
  step: number;
  title: string;
  description: ReactNode;
}

export function GuideStep({ step, title, description }: GuideStepProps) {
  return (
    <li className="flex items-start gap-3">
      <span className="shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">
        {step}
      </span>
      <span>
        <strong className="text-foreground">{title}</strong> - {description}
      </span>
    </li>
  );
}

