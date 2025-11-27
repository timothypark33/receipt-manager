interface StatCardProps {
  label: string;
  value: string | number;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  valueClassName = "",
}: StatCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <p className="text-sm text-muted mb-1">{label}</p>
      <p className={`text-2xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

