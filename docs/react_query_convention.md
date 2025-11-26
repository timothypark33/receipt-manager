# React Query 훅 컨벤션

본 문서는 프로젝트에서 React Query를 사용할 때의 구조적 컨벤션과 베스트 프랙티스를 정의한다.

---

## 1. 핵심 원칙

**모든 query/mutation은 컴포넌트 함수 내부에서 직접 선언하지 않고, 반드시 '커스텀 훅'으로 분리한다.**

컴포넌트는 UI 렌더링에만 집중하고, 데이터 페칭 로직은 커스텀 훅으로 분리하여 재사용성과 유지보수성을 높인다.

---

## 2. 폴더 구조

도메인별로 기능을 그룹화하는 **Feature-based 구조**를 사용한다.

```
src/features/
├── receipts/
│   ├── api/
│   │   ├── getReceipts.ts          # API 호출 함수
│   │   ├── uploadReceipt.ts
│   │   └── index.ts                 # export 모음
│   ├── queries/
│   │   ├── keys.ts                  # Query Key 정의
│   │   └── useReceiptsQuery.ts     # Query Hook
│   └── mutations/
│       └── useUploadReceiptMutation.ts  # Mutation Hook
├── transactions/
│   ├── api/
│   │   └── getTransactions.ts
│   └── queries/
│       ├── keys.ts
│       └── useTransactionsQuery.ts
└── reports/
    ├── api/
    │   └── getReports.ts
    └── queries/
        ├── keys.ts
        └── useReportsQuery.ts
```

---

## 3. Query Key 관리

### 3.1 Query Key 구조

각 도메인별로 `keys.ts` 파일을 만들어 Query Key를 중앙 관리한다.

**예시: `features/receipts/queries/keys.ts`**

```typescript
export const receiptKeys = {
  all: ['receipts'] as const,
  lists: () => [...receiptKeys.all, 'list'] as const,
  list: (filters?: { 
    search?: string
    status?: string
    categoryId?: string
    tagId?: string
    month?: string
  }) => [...receiptKeys.lists(), filters] as const,
  details: () => [...receiptKeys.all, 'detail'] as const,
  detail: (id: number) => [...receiptKeys.details(), id] as const,
}
```

### 3.2 Query Key 계층 구조

```
['receipts']                          # all
['receipts', 'list']                  # lists
['receipts', 'list', { search: '...' }]  # list with filters
['receipts', 'detail']                # details
['receipts', 'detail', 123]           # detail with id
```

이 구조의 장점:
- `invalidateQueries({ queryKey: receiptKeys.lists() })`로 모든 리스트 쿼리 무효화 가능
- `invalidateQueries({ queryKey: receiptKeys.all })`로 도메인 전체 무효화 가능
- 타입 안정성 보장

---

## 4. API 함수 분리

### 4.1 API 함수 작성 규칙

모든 API 호출은 `api/` 폴더에 분리한다.

**예시: `features/receipts/api/getReceipts.ts`**

```typescript
import type { ReceiptWithRelations } from '@/lib/db-types'

export interface GetReceiptsParams {
  search?: string
  status?: string
  categoryId?: string
  tagId?: string
  month?: string
}

export const getReceipts = async (
  params: GetReceiptsParams = {}
): Promise<ReceiptWithRelations[]> => {
  const searchParams = new URLSearchParams()
  if (params.search) searchParams.set('search', params.search)
  if (params.status) searchParams.set('status', params.status)
  // ... 기타 파라미터 처리

  const res = await fetch(`/api/receipts?${searchParams.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch receipts')
  return res.json()
}
```

### 4.2 API 함수 규칙

1. **타입 정의**: 파라미터와 반환 타입을 명시적으로 정의
2. **에러 처리**: `fetch` 실패 시 적절한 에러 throw
3. **파라미터 처리**: URLSearchParams 등으로 쿼리 스트링 구성
4. **Export**: `api/index.ts`에서 재export하여 사용 편의성 향상

---

## 5. Query Hook 작성

### 5.1 Query Hook 구조

**예시: `features/receipts/queries/useReceiptsQuery.ts`**

```typescript
import { useQuery } from '@tanstack/react-query'
import { receiptKeys } from './keys'
import { getReceipts, type GetReceiptsParams } from '../api/getReceipts'

export const useReceiptsQuery = (params: GetReceiptsParams = {}) => {
  return useQuery({
    queryKey: receiptKeys.list(params),
    queryFn: () => getReceipts(params),
    staleTime: 1000 * 60, // 1분
  })
}
```

### 5.2 Query Hook 규칙

1. **Query Key 사용**: `keys.ts`에서 정의한 Query Key 사용
2. **API 함수 연결**: `queryFn`에서 분리한 API 함수 호출
3. **StaleTime 설정**: 도메인 특성에 맞는 캐싱 전략 설정
   - 자주 변경되는 데이터: `staleTime: 0` (기본값)
   - 상대적으로 안정적인 데이터: `staleTime: 1000 * 60` (1분)
   - 거의 변하지 않는 데이터: `staleTime: 1000 * 60 * 10` (10분)

---

## 6. Mutation Hook 작성

### 6.1 Mutation Hook 구조

**예시: `features/receipts/mutations/useUploadReceiptMutation.ts`**

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadReceipt } from '../api/uploadReceipt'
import { receiptKeys } from '../queries/keys'

export const useUploadReceiptMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadReceipt,
    onSuccess: () => {
      // 관련 쿼리 무효화하여 자동 새로고침
      queryClient.invalidateQueries({ queryKey: receiptKeys.lists() })
    },
  })
}
```

### 6.2 Mutation Hook 규칙

1. **Query Client 사용**: `useQueryClient`로 쿼리 무효화 처리
2. **onSuccess 처리**: 성공 시 관련 쿼리 무효화로 UI 자동 업데이트
3. **에러 처리**: 필요시 `onError` 콜백 추가

---

## 7. 네이밍 컨벤션

### 7.1 Hook 네이밍

| 패턴 | 예시 | 설명 |
|------|------|------|
| Query Hook | `useReceiptsQuery` | 복수형 (리스트) |
| Query Hook | `useReceiptQuery` | 단수형 (상세) |
| Mutation Hook | `useCreateReceiptMutation` | Create 동작 |
| Mutation Hook | `useUpdateReceiptMutation` | Update 동작 |
| Mutation Hook | `useDeleteReceiptMutation` | Delete 동작 |
| Mutation Hook | `useUploadReceiptMutation` | 특정 동작 |

### 7.2 파일 네이밍

- API 함수: `getReceipts.ts`, `uploadReceipt.ts` (동사 + 명사)
- Query Hook: `useReceiptsQuery.ts` (use + 명사 + Query)
- Mutation Hook: `useUploadReceiptMutation.ts` (use + 동사 + 명사 + Mutation)
- Keys: `keys.ts` (고정)

---

## 8. 컴포넌트에서 사용

### 8.1 Before (비추천)

```typescript
function ReceiptsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['receipts', search, status],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      // ...
      const res = await fetch(`/api/receipts?${params.toString()}`)
      return res.json()
    },
  })
  
  // ...
}
```

**문제점:**
- 컴포넌트가 비대해짐
- 재사용 불가능
- 테스트 어려움
- Query Key 관리 어려움

### 8.2 After (추천)

```typescript
import { useReceiptsQuery } from '@/features/receipts/queries/useReceiptsQuery'
import { useUploadReceiptMutation } from '@/features/receipts/mutations/useUploadReceiptMutation'

function ReceiptsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  
  const { data: receipts, isLoading } = useReceiptsQuery({
    search: search || undefined,
    status: status !== 'all' ? status : undefined,
  })
  
  const uploadMutation = useUploadReceiptMutation()
  
  const handleUpload = async (file: File) => {
    try {
      await uploadMutation.mutateAsync(file)
      // 성공 처리
    } catch (error) {
      // 에러 처리
    }
  }
  
  // ...
}
```

**장점:**
- 컴포넌트가 간결해짐
- 재사용 가능
- 테스트 용이
- Query Key 중앙 관리

---

## 9. 베스트 프랙티스

### 9.1 Query Key 충돌 방지

- 도메인별로 독립적인 Query Key 네임스페이스 사용
- `keys.ts` 파일로 중앙 관리하여 오타 방지

### 9.2 타입 안정성

- API 함수의 파라미터와 반환 타입 명시
- Query Hook에서 타입 추론 활용

### 9.3 에러 처리

- API 함수에서 적절한 에러 throw
- 컴포넌트에서 `isError`, `error` 상태 활용

### 9.4 캐싱 전략

- 데이터 특성에 맞는 `staleTime` 설정
- 자주 변경되는 데이터는 짧게, 안정적인 데이터는 길게

### 9.5 Query 무효화

- Mutation 성공 시 관련 Query만 무효화
- `invalidateQueries`에 적절한 Query Key 범위 지정

---

## 10. 예시: 전체 플로우

### 10.1 API 함수 생성

```typescript
// features/receipts/api/getReceipts.ts
export const getReceipts = async (params) => {
  // API 호출 로직
}
```

### 10.2 Query Key 정의

```typescript
// features/receipts/queries/keys.ts
export const receiptKeys = {
  all: ['receipts'] as const,
  list: (filters) => [...receiptKeys.all, 'list', filters] as const,
}
```

### 10.3 Query Hook 생성

```typescript
// features/receipts/queries/useReceiptsQuery.ts
export const useReceiptsQuery = (params) => {
  return useQuery({
    queryKey: receiptKeys.list(params),
    queryFn: () => getReceipts(params),
  })
}
```

### 10.4 컴포넌트에서 사용

```typescript
// routes/receipts.tsx
const { data: receipts } = useReceiptsQuery({ search, status })
```

---

## 11. 체크리스트

새로운 Query/Mutation을 추가할 때 다음을 확인:

- [ ] API 함수가 `api/` 폴더에 분리되어 있는가?
- [ ] Query Key가 `keys.ts`에 정의되어 있는가?
- [ ] Query Hook이 `queries/` 폴더에 있는가?
- [ ] Mutation Hook이 `mutations/` 폴더에 있는가?
- [ ] 컴포넌트에서 직접 `useQuery`를 사용하지 않는가?
- [ ] 적절한 `staleTime`이 설정되어 있는가?
- [ ] Mutation 성공 시 관련 Query가 무효화되는가?
- [ ] 타입이 명시적으로 정의되어 있는가?

---

## 12. 참고 자료

- [TanStack Query 공식 문서](https://tanstack.com/query/latest)
- [React Query Best Practices](https://tkdodo.eu/blog/practical-react-query)

