"use client";

import { useState } from "react";

export interface ToggleProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  trueLabel?: string;
  falseLabel?: string;
}

export function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
  trueLabel = "있음",
  falseLabel = "없음",
}: ToggleProps) {
  return (
    <div className="flex items-center justify-between">
      {label && (
        <label className="text-sm font-medium text-muted">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-border"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
      <span className="text-sm text-muted ml-2">
        {checked ? trueLabel : falseLabel}
      </span>
    </div>
  );
}



