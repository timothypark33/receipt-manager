# 공통 컴포넌트 관리 가이드

## 1. 디렉토리 구조

```
src/
  components/
    ui/              # 기본 UI 컴포넌트 (재사용 가능한 순수 컴포넌트)
      Button.tsx
      Input.tsx
      Modal.tsx
      Card.tsx
      Badge.tsx
      Table.tsx
      ...
    
    layout/          # 레이아웃 관련 컴포넌트
      Sidebar.tsx
      Header.tsx
      Footer.tsx
      PageContainer.tsx
    
    features/        # 기능별 컴포넌트 (비즈니스 로직 포함)
      receipts/
        ReceiptCard.tsx
        ReceiptModal.tsx
        ReceiptUpload.tsx
      transactions/
        TransactionTable.tsx
        TransactionDetail.tsx
      ...
    
    shared/          # 공통 유틸리티 컴포넌트
      ConfirmModal.tsx
      LoadingSpinner.tsx
      ErrorBoundary.tsx
      EmptyState.tsx
```

## 2. 컴포넌트 분류 기준

### 2.1 UI 컴포넌트 (`ui/`)
- **특징**: 비즈니스 로직 없음, props로 동작 제어
- **예시**: Button, Input, Modal, Card
- **원칙**: 
  - 완전히 재사용 가능
  - 스타일만 담당
  - 외부 상태 의존 최소화

### 2.2 Layout 컴포넌트 (`layout/`)
- **특징**: 페이지 구조 담당
- **예시**: Sidebar, Header, PageContainer
- **원칙**:
  - 라우팅과 밀접한 관계
  - 전역 상태 사용 가능

### 2.3 Feature 컴포넌트 (`features/`)
- **특징**: 특정 기능 도메인에 속함
- **예시**: ReceiptCard, TransactionTable
- **원칙**:
  - 도메인별로 폴더 분리
  - API 호출 포함 가능
  - 해당 기능에서만 사용

### 2.4 Shared 컴포넌트 (`shared/`)
- **특징**: 여러 기능에서 공통 사용
- **예시**: ConfirmModal, LoadingSpinner
- **원칙**:
  - 범용적 유틸리티
  - 여러 페이지에서 사용

## 3. 컴포넌트 작성 규칙

### 3.1 파일 구조

```typescript
// components/ui/Button.tsx
"use client"; // Client Component인 경우

import { ButtonHTMLAttributes, forwardRef } from "react";

// Props 타입 정의
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

// 컴포넌트
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", isLoading, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`btn btn-${variant} btn-${size} ${isLoading ? "opacity-50" : ""}`}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? "로딩 중..." : children}
      </button>
    );
  }
);

Button.displayName = "Button";
```

### 3.2 인덱스 파일로 Export

```typescript
// components/ui/index.ts
export { Button } from "./Button";
export { Input } from "./Input";
export { Modal } from "./Modal";
export type { ButtonProps } from "./Button";
export type { InputProps } from "./Input";
export type { ModalProps } from "./Modal";
```

### 3.3 사용 예시

```typescript
// app/receipts/page.tsx
import { Button, Modal } from "@/src/components/ui";
import { ReceiptCard } from "@/src/components/features/receipts";
import { ConfirmModal } from "@/src/components/shared";
```

## 4. 컴포넌트 네이밍 규칙

- **PascalCase**: 컴포넌트 파일명과 컴포넌트명
- **파일명 = 컴포넌트명**: `Button.tsx` → `export const Button`
- **폴더명 = 소문자**: `features/receipts/`

## 5. 타입 관리

### 5.1 Props 타입
- 컴포넌트 파일 내부에 정의
- `export interface ComponentNameProps` 형식

### 5.2 공통 타입
- `src/types/` 디렉토리에 정의
- 여러 컴포넌트에서 공유하는 타입

## 6. 스타일 규칙

- **TailwindCSS 사용**: 클래스 기반 스타일링
- **CSS 변수 활용**: 다크모드 지원 (`var(--foreground)` 등)
- **일관성 유지**: 공통 스타일은 `globals.css`에 정의

## 7. 현재 프로젝트 적용 예시

### 현재 구조
```
src/components/
  Sidebar.tsx          → layout/Sidebar.tsx
  ConfirmResetModal.tsx → shared/ConfirmModal.tsx (일반화)
```

### 개선 제안
1. `Sidebar.tsx` → `layout/Sidebar.tsx`로 이동
2. `ConfirmResetModal.tsx` → `shared/ConfirmModal.tsx`로 일반화
3. 새로운 UI 컴포넌트는 `ui/` 폴더에 추가

## 8. 컴포넌트 추가 체크리스트

- [ ] 적절한 폴더에 배치되었는가? (ui/layout/features/shared)
- [ ] Props 타입이 명확히 정의되었는가?
- [ ] `index.ts`에 export 되었는가?
- [ ] 재사용 가능한가? (비즈니스 로직 분리)
- [ ] 접근성 고려되었는가? (aria-label, keyboard navigation)
- [ ] 다크모드 지원되는가?



