import Link from "next/link";
import type { ReactNode } from "react";

interface QuickActionCardProps {
  href: string;
  icon: ReactNode;
  iconBgClass: string;
  title: string;
  description: string;
}

export function QuickActionCard({
  href,
  icon,
  iconBgClass,
  title,
  description,
}: QuickActionCardProps) {
  return (
    <Link href={href} className="group">
      <div className="bg-card border border-border rounded-xl p-6 transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10">
        <div
          className={`w-12 h-12 ${iconBgClass} rounded-lg flex items-center justify-center mb-4`}
        >
          {icon}
        </div>
        <h3 className="text-lg font-semibold mb-2 group-hover:text-accent">
          {title}
        </h3>
        <p className="text-sm text-muted">{description}</p>
      </div>
    </Link>
  );
}

