"use client";

interface ReceiptModalHeaderProps {
  title: string;
  onClose: () => void;
  disabled?: boolean;
}

export function ReceiptModalHeader({
  title,
  onClose,
  disabled = false,
}: ReceiptModalHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <button
        onClick={onClose}
        className="text-muted hover:text-foreground transition-colors"
        disabled={disabled}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

