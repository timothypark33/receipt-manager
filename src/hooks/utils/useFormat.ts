"use client";

import { useCallback } from "react";

export interface UseFormatReturn {
  formatAmount: (amount: number | null) => string;
  formatDate: (dateStr: string) => string;
  formatDateTime: (dateStr: string) => string;
  formatMonth: (month: string) => string;
}

export function useFormat(): UseFormatReturn {
  const formatAmount = useCallback((amount: number | null) => {
    if (amount === null || amount === undefined) return "-";
    return amount.toLocaleString("ko-KR") + "원";
  }, []);

  const formatDate = useCallback((dateStr: string) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  const formatDateTime = useCallback((dateStr: string) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, []);

  const formatMonth = useCallback((month: string) => {
    if (!month) return "-";
    const [year, m] = month.split("-");
    return `${parseInt(m)}월`;
  }, []);

  return {
    formatAmount,
    formatDate,
    formatDateTime,
    formatMonth,
  };
}



