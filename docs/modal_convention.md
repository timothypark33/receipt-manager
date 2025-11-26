# 모달 컨벤션 (Portal 패턴)

본 문서는 프로젝트에서 모달을 구현할 때 사용하는 Portal 패턴 컨벤션을 정의한다.

---

## 1. 핵심 원칙

**모든 모달은 React Portal을 사용하여 `modal-root`에 렌더링한다.**

이를 통해 DOM 구조 분리, z-index 문제 해결, 성능 최적화를 달성한다.

---

## 2. Portal 패턴이란?

React Portal은 컴포넌트를 부모 컴포넌트의 DOM 계층 구조 외부의 DOM 노드로 렌더링할 수 있게 해주는 기능이다.

```tsx
import { createPortal } from 'react-dom'

// 일반 렌더링: 부모 DOM 안에 렌더링
<div>
  <Modal />
</div>

// Portal 렌더링: modal-root에 렌더링
createPortal(<Modal />, document.getElementById('modal-root'))
```

---

## 3. HTML 구조

### 3.1 index.html 또는 Root 컴포넌트

모달을 위한 별도의 root 요소를 추가한다.

```html
<!-- index.html -->
<div id="root"></div>
<div id="modal-root"></div>
```

또는 TanStack Start의 경우 `__root.tsx`에서:

```tsx
function RootContent({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <div id="modal-root"></div>
        <Scripts />
      </body>
    </html>
  )
}
```

---

## 4. Modal 컴포넌트 구조

### 4.1 기본 Modal 컴포넌트

**파일 위치**: `src/components/Modal.tsx`

```tsx
import { ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  overlayClassName?: string
  closeOnOverlayClick?: boolean
}

export function Modal({
  isOpen,
  onClose,
  children,
  className = '',
  overlayClassName = '',
  closeOnOverlayClick = true,
}: ModalProps) {
  // ESC 키로 모달 닫기
  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // body 스크롤 방지
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const modalRoot = document.getElementById('modal-root')
  if (!modalRoot) {
    console.warn('modal-root element not found. Modal will not render.')
    return null
  }

  return createPortal(
    <div
      className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm ${overlayClassName}`}
      onClick={closeOnOverlayClick ? onClose : undefined}
    >
      <div className={className} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    modalRoot
  )
}
```

### 4.2 Modal Props 설명

| Prop | 타입 | 필수 | 기본값 | 설명 |
|------|------|------|--------|------|
| `isOpen` | `boolean` | ✅ | - | 모달 열림/닫힘 상태 |
| `onClose` | `() => void` | ✅ | - | 모달 닫기 콜백 |
| `children` | `ReactNode` | ✅ | - | 모달 내용 |
| `className` | `string` | ❌ | `''` | 모달 컨텐츠 영역 클래스 |
| `overlayClassName` | `string` | ❌ | `''` | 오버레이 영역 클래스 |
| `closeOnOverlayClick` | `boolean` | ❌ | `true` | 오버레이 클릭 시 닫기 여부 |

---

## 5. 사용 예시

### 5.1 기본 사용법

```tsx
import { useState } from 'react'
import { Modal } from '@/components/Modal'

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button onClick={() => setIsOpen(true)}>모달 열기</button>
      
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        className="bg-white rounded-lg p-6 max-w-md w-full"
      >
        <h2>모달 제목</h2>
        <p>모달 내용</p>
        <button onClick={() => setIsOpen(false)}>닫기</button>
      </Modal>
    </>
  )
}
```

### 5.2 커스텀 스타일링

```tsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
  overlayClassName="backdrop-blur-md"
  closeOnOverlayClick={true}
>
  <div className="p-6">
    {/* 모달 내용 */}
  </div>
</Modal>
```

### 5.3 오버레이 클릭 비활성화

```tsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  closeOnOverlayClick={false}
  className="bg-white rounded-lg p-6"
>
  <p>이 모달은 오버레이 클릭으로 닫을 수 없습니다</p>
  <button onClick={onClose}>닫기</button>
</Modal>
```

---

## 6. 장점

### 6.1 DOM 구조 분리

모달이 `#root` 밖의 `#modal-root`에 렌더링되어 DOM 계층 구조가 분리된다.

```
#root
  └─ App
      └─ Component

#modal-root
  └─ Modal (Portal)
```

### 6.2 z-index 문제 해결

모달이 독립적인 DOM 트리에 위치하여 z-index 충돌이 발생하지 않는다.

### 6.3 Props 명확성

`isOpen`과 `onClose` 두 개의 필수 props만으로 모달 상태를 명확하게 관리한다.

### 6.4 성능 최적화

별도 트리에서 렌더링되어 부모 컴포넌트의 리렌더링 영향을 받지 않는다.

### 6.5 간단함

추가 라이브러리 없이 React의 기본 기능만 사용한다.

---

## 7. 베스트 프랙티스

### 7.1 상태 관리

모달 열림/닫힘 상태는 부모 컴포넌트에서 관리한다.

```tsx
// ✅ 좋은 예
const [isOpen, setIsOpen] = useState(false)

// ❌ 나쁜 예 (Modal 내부에서 상태 관리)
<Modal isOpen={true} onClose={() => {}} />
```

### 7.2 ESC 키 지원

Modal 컴포넌트에 이미 ESC 키 핸들링이 포함되어 있다. 추가 구현 불필요.

### 7.3 Body 스크롤 방지

Modal 컴포넌트에 이미 body 스크롤 방지가 포함되어 있다.

### 7.4 접근성 (A11y)

필요시 `aria-modal`, `aria-labelledby` 등 접근성 속성 추가:

```tsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  className="bg-white rounded-lg p-6"
>
  <div role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <h2 id="modal-title">모달 제목</h2>
    {/* 내용 */}
  </div>
</Modal>
```

### 7.5 포커스 관리

복잡한 모달의 경우 포커스 트랩(focus trap)을 추가할 수 있다:

```tsx
// 필요시 react-focus-lock 같은 라이브러리 사용
import FocusLock from 'react-focus-lock'

<Modal isOpen={isOpen} onClose={onClose}>
  <FocusLock>
    {/* 모달 내용 */}
  </FocusLock>
</Modal>
```

---

## 8. 네이밍 컨벤션

### 8.1 컴포넌트 이름

- 기본 모달: `Modal`
- 특수 목적 모달: `ReceiptDetailModal`, `ConfirmModal` 등

### 8.2 상태 변수 이름

```tsx
// ✅ 좋은 예
const [isModalOpen, setIsModalOpen] = useState(false)
const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false)

// ❌ 나쁜 예
const [open, setOpen] = useState(false)
const [show, setShow] = useState(false)
```

### 8.3 파일 구조

```
src/components/
├── Modal.tsx              # 기본 Modal 컴포넌트
├── ReceiptDetailModal.tsx  # 영수증 상세 모달 (선택)
└── ConfirmModal.tsx        # 확인 모달 (선택)
```

---

## 9. 체크리스트

새로운 모달을 추가할 때 다음을 확인:

- [ ] `modal-root` 요소가 HTML에 존재하는가?
- [ ] `Modal` 컴포넌트를 import 했는가?
- [ ] `isOpen`과 `onClose` props를 올바르게 전달했는가?
- [ ] 모달 내용에 닫기 버튼이 있는가?
- [ ] ESC 키로 닫히는지 확인했는가?
- [ ] 오버레이 클릭으로 닫히는지 확인했는가?
- [ ] 모달이 열릴 때 body 스크롤이 막히는가?
- [ ] z-index 충돌이 없는가?

---

## 10. Before & After

### 10.1 Before (비추천)

```tsx
// 일반적인 모달 구현
{isOpen && (
  <div className="fixed inset-0 z-50">
    <div className="modal-content">
      {/* 내용 */}
    </div>
  </div>
)}
```

**문제점:**
- z-index 충돌 가능
- DOM 구조가 복잡해짐
- 부모 컴포넌트의 스타일 영향 받음

### 10.2 After (추천)

```tsx
// Portal 패턴 사용
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  className="bg-white rounded-lg p-6"
>
  {/* 내용 */}
</Modal>
```

**장점:**
- z-index 문제 없음
- DOM 구조 분리
- 재사용 가능
- 명확한 API

---

## 11. 참고 자료

- [React Portal 공식 문서](https://react.dev/reference/react-dom/createPortal)
- [Accessible Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

