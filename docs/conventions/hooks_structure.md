# 공통 Hook 관리 가이드

## 1. 디렉토리 구조

```
src/
  hooks/
    api/              # API 호출 관련 hooks
      useTransactions.ts
      useReceipts.ts
      useTags.ts
      useReports.ts
    
    ui/               # UI 상태 관리 hooks
      useModal.ts
      useToast.ts
      useDebounce.ts
      useLocalStorage.ts
    
    utils/            # 유틸리티 hooks
      useFormat.ts    # 포맷팅 (금액, 날짜 등)
      usePagination.ts
    
    features/         # 기능별 복합 hooks (선택적)
      receipts/
        useReceiptUpload.ts
        useReceiptFilter.ts
```

## 2. Hook 분류 기준

### 2.1 API Hooks (`hooks/api/`)
- **특징**: 서버 데이터 페칭 및 상태 관리
- **예시**: `useTransactions`, `useReceipts`
- **원칙**:
  - 데이터 조회, 생성, 수정, 삭제 로직 포함
  - 로딩/에러 상태 관리
  - 필요시 React Query 도입 가능

### 2.2 UI Hooks (`hooks/ui/`)
- **특징**: UI 상태 관리 (모달, 토스트 등)
- **예시**: `useModal`, `useToast`, `useDebounce`
- **원칙**:
  - 컴포넌트와 독립적으로 재사용 가능
  - 상태만 관리, 렌더링 로직 없음

### 2.3 Utils Hooks (`hooks/utils/`)
- **특징**: 범용 유틸리티 함수
- **예시**: `useFormat`, `usePagination`
- **원칙**:
  - 순수 함수적 특성
  - 여러 컴포넌트에서 공통 사용

### 2.4 Feature Hooks (`hooks/features/`)
- **특징**: 특정 기능의 복합 로직
- **예시**: `useReceiptUpload`, `useReceiptFilter`
- **원칙**:
  - 여러 API/UI hook을 조합
  - 비즈니스 로직 포함

## 3. Hook 작성 규칙

### 3.1 네이밍 규칙

- **항상 `use`로 시작**: `useTransactions`, `useModal`
- **명확한 동사 사용**: `useFetch`, `useUpload`, `useDelete`
- **명사는 복수형**: `useTransactions` (O), `useTransaction` (X, 단일일 때만)

### 3.2 파일 구조

```typescript
// hooks/api/useTransactions.ts
"use client";

import { useState, useEffect, useCallback } from "react";

export interface UseTransactionsOptions {
  page?: number;
  limit?: number;
  search?: string;
  type?: "all" | "withdrawal" | "deposit";
  month?: string;
}

export interface UseTransactionsReturn {
  transactions: Transaction[];
  pagination: Pagination;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTransactions(options: UseTransactionsOptions = {}): UseTransactionsReturn {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ /* ... */ });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: options.page?.toString() || "1",
        limit: options.limit?.toString() || "50",
        search: options.search || "",
        type: options.type || "all",
        month: options.month || "",
      });

      const res = await fetch(`/api/transactions?${params}`);
      const json = await res.json();

      if (json.data) {
        setTransactions(json.data);
        setPagination(json.pagination);
      } else {
        setError(json.error || "데이터 조회 실패");
      }
    } catch (err) {
      setError("네트워크 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit, options.search, options.type, options.month]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    transactions,
    pagination,
    loading,
    error,
    refetch: fetchTransactions,
  };
}
```

### 3.3 반환값 구조

```typescript
// 표준 반환값 구조
{
  data: T | null;           // 데이터
  loading: boolean;         // 로딩 상태
  error: string | null;    // 에러 메시지
  refetch: () => void;     // 재조회 함수
  mutate?: (data: T) => void; // 수정 함수 (필요시)
}
```

## 4. Hook 사용 예시

### 4.1 API Hook 사용

```typescript
// app/transactions/page.tsx
"use client";

import { useTransactions } from "@/src/hooks/api/useTransactions";

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  
  const { transactions, pagination, loading, error, refetch } = useTransactions({
    search,
    type,
    page: 1,
    limit: 50,
  });

  if (loading) return <div>로딩 중...</div>;
  if (error) return <div>에러: {error}</div>;

  return (
    <div>
      {/* UI */}
    </div>
  );
}
```

### 4.2 UI Hook 사용

```typescript
// hooks/ui/useModal.ts
"use client";

import { useState, useCallback } from "react";

export function useModal() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return {
    isOpen,
    open,
    close,
    toggle,
  };
}

// 사용 예시
const modal = useModal();
<Modal isOpen={modal.isOpen} onClose={modal.close}>...</Modal>
```

### 4.3 Utils Hook 사용

```typescript
// hooks/utils/useFormat.ts
"use client";

export function useFormat() {
  const formatAmount = useCallback((amount: number | null) => {
    if (amount === null) return "-";
    return amount.toLocaleString("ko-KR") + "원";
  }, []);

  const formatDate = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  return {
    formatAmount,
    formatDate,
  };
}

// 사용 예시
const { formatAmount, formatDate } = useFormat();
<p>{formatAmount(transaction.withdrawal)}</p>
```

## 5. 인덱스 파일로 Export

```typescript
// hooks/api/index.ts
export { useTransactions } from "./useTransactions";
export { useReceipts } from "./useReceipts";
export { useTags } from "./useTags";
export type { UseTransactionsOptions, UseTransactionsReturn } from "./useTransactions";

// hooks/index.ts (통합)
export * from "./api";
export * from "./ui";
export * from "./utils";
```

## 6. React Query 도입 시 (선택적)

현재는 기본 `useState` + `useEffect` 패턴을 사용하지만, 필요시 React Query로 마이그레이션 가능:

```typescript
// hooks/api/useTransactions.ts (React Query 버전)
import { useQuery } from "@tanstack/react-query";
import { receiptKeys } from "./keys";

export function useTransactions(options: UseTransactionsOptions) {
  return useQuery({
    queryKey: transactionKeys.list(options),
    queryFn: () => fetchTransactions(options),
  });
}
```

## 7. Hook 추가 체크리스트

- [ ] 적절한 폴더에 배치되었는가? (api/ui/utils/features)
- [ ] `use` 접두사가 붙었는가?
- [ ] 반환값 타입이 명확히 정의되었는가?
- [ ] 에러 처리와 로딩 상태가 포함되었는가?
- [ ] `index.ts`에 export 되었는가?
- [ ] 의존성 배열이 올바르게 설정되었는가?

## 8. 현재 프로젝트 적용 예시

### 기존 코드 개선

**Before:**
```typescript
// app/transactions/page.tsx
const [transactions, setTransactions] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  // 긴 fetch 로직...
}, []);
```

**After:**
```typescript
// app/transactions/page.tsx
import { useTransactions } from "@/src/hooks/api/useTransactions";

const { transactions, loading, error, refetch } = useTransactions({ page: 1 });
```



