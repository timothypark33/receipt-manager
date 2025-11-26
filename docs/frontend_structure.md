# 프론트엔드 구조 설계 (React + Vite)

본 문서는 3개 핵심 메뉴 기반으로 컴포넌트/라우팅 구조를 정의한다.

---

# 1. 디렉토리 구조

```
src/
  api/
    auth.ts
    receipts.ts
    transactions.ts
    tags.ts
    categories.ts
    links.ts

  components/
    ReceiptCard/
    TransactionTable/
    Filters/
    ReceiptModal/
    UploadButton/
    PivotTable/
    TagSelector/
    CategorySelector/

  pages/
    Transactions/
      index.tsx
    Reports/
      index.tsx
    Receipts/
      index.tsx

  hooks/
    useReceipts.ts
    useTransactions.ts
    usePivotReport.ts

  utils/
    date.ts
    currency.ts

  router/
    index.tsx
```

---

# 2. 라우팅

| 경로 | 화면 |
|------|------|
| `/transactions` | 거래 내역 |
| `/reports` | 월별 요약 |
| `/receipts` | 영수증 갤러리 |

---

# 3. 공통 UI 구성

### Header

- 검색창 / 업로드 버튼 / 유저 메뉴

### Sidebar

- 거래 내역
- 월별 요약
- 영수증 갤러리

---

# 4. 각 페이지 상세

## 4.1 거래 내역(Transactions)

- `<TransactionTable />`
- `<Filters />`
- 상세 패널(`<TransactionDetail />`)
- "영수증 연결하기" → `<ReceiptPicker />`

## 4.2 월별 요약(Reports)

- `<PivotTable />`
- 연도 선택, 레벨 선택(대/중/소)
- 클릭 시 `/transactions?filter=...` 이동

## 4.3 영수증 갤러리(Receipts)

- `<ReceiptCard />` 그리드
- 필터(기간/태그/카테고리)
- `<ReceiptModal />`에서 편집

---

# 5. 상태 관리

- React Query 사용 권장
- receipts / transactions / tags / categories 캐싱
- ReceiptModal 편집 → 즉시 invalidate 처리

---

# 6. 업로드 플로우

1. `<UploadButton />` → 이미지 선택
2. `/api/receipts/upload` → receipt_id 반환
3. OCR 자동 실행 → 갤러리에서 "검토 필요" 표시
4. 클릭 후 `<ReceiptModal />`에서 수정

