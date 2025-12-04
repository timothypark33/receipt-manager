# 거래 내역 - 영수증 매칭 규칙

거래 내역(Transaction)과 영수증(Receipt)을 연결하는 매칭 규칙 및 API 명세입니다.

## 1. 매칭 로직

### 1.1 기본 원칙

- **금액은 필수 일치**: 거래 내역 금액과 영수증 금액이 정확히 일치해야 매칭 후보가 됩니다
- **날짜 범위**: 영수증 결제일(`paidAt`)과 거래일(`date`)의 차이가 최대 6개월 이내
- **시간 고려**: 날짜 비교 시 시간(HH:mm:ss)까지 고려합니다
- **정렬 기준**: 날짜 차이가 작을수록 상단에 표시 (점수 개념은 사용하지 않음)

### 1.2 매칭 조건

```typescript
// 매칭 후보 조건
1. amount === receipt.totalPrice (필수)
2. Math.abs(transaction.date - receipt.paidAt) <= 6개월
3. receipt.transactionId === null (연결되지 않은 영수증만)

// 정렬 기준
ORDER BY Math.abs(transaction.date - receipt.paidAt) ASC
```

### 1.3 날짜 관계

- 일반적으로 영수증이 거래 내역보다 먼저 발생 (`receipt.paidAt <= transaction.date`)
- 예외: 선입금 후 영수증 발행 케이스 존재
- 최대 허용 범위: 6개월 (약 180일)

## 2. 데이터 모델

### 2.1 ID 구조

- **PK**: auto-increment integer (id)
- **displayId**: 표시용 ID (UI에 직접 표시하지 않음)
- **연결 표시**: 이미지가 거래 내역에 연결될 때 거래 ID 표기

```typescript
interface Transaction {
  id: number;              // PK (auto-increment)
  displayId?: string;      // 선택적 표시용 ID (예: "T-20240115-001")
  date: Date;              // 거래 일시
  amount: number;          // 금액
  name: string;            // 이름 (띄어쓰기 포함 가능)
  receiptId?: number;      // 연결된 영수증 ID (nullable)
  // ...
}

interface Receipt {
  id: number;              // PK (auto-increment)
  displayId?: string;      // 선택적 표시용 ID (예: "R-20240115-001")
  paidAt: Date;            // 결제 일시
  totalPrice: number;      // 총 금액
  storeName?: string;      // 상호명 (선택)
  transactionId?: number;  // 연결된 거래 ID (nullable)
  deletedAt?: Date;        // Soft delete
  // ...
}
```

### 2.2 필수 필드

**거래 내역 (Transaction)**
- 필수: `date`, `amount`
- 선택: `name`, `receiptId`

**영수증 (Receipt)**
- 필수: `paidAt`, `totalPrice`
- 선택: `storeName`, `transactionId`
- 특이사항: `storeName`이 없으면 연결 후 거래 내역의 `name`으로 업데이트

### 2.3 이름 처리

- **정규화 없음**: 입력된 문자열 그대로 저장
- **띄어쓰기 허용**: "박 승열", "박승열" 모두 가능
- **대소문자 구분**: 입력 그대로 유지
- **특수문자 허용**: 모든 문자 허용

```typescript
// 예시
name: "박승열"      // OK
name: "박 승열"     // OK
name: "고1곽정훈"   // OK
name: "PARK"        // OK
```

## 3. API 명세

### 3.1 매칭 후보 조회

**GET** `/api/transactions/{transactionId}/receipt-candidates`

거래 내역에 연결 가능한 영수증 후보 목록을 반환합니다.

**Query Parameters:**
- `limit` (optional): 최대 결과 수 (기본값: 50)

**Response:**
```json
{
  "data": [
    {
      "id": 123,
      "paidAt": "2024-01-15T14:30:00Z",
      "totalPrice": 15000,
      "storeName": "카페 라떼",
      "dateDiff": 3600000,  // milliseconds
      "dateDiffDays": 0.04  // days (참고용)
    }
  ]
}
```

**정렬 순서:**
```sql
ORDER BY ABS(TIMESTAMPDIFF(SECOND, receipt.paidAt, transaction.date)) ASC
```

### 3.2 매칭 연결

**POST** `/api/transactions/{transactionId}/link-receipt`

거래 내역과 영수증을 연결합니다.

**Request Body:**
```json
{
  "receiptId": 123
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "transactionId": 45,
    "receiptId": 123,
    "linkedAt": "2024-01-15T10:00:00Z"
  }
}
```

**Error Response (409 Conflict):**
```json
{
  "error": "이미 연결된 영수증입니다",
  "linkedTransactionId": 30,
  "linkedTransactionDate": "2024-01-10T14:20:00Z"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "금액이 일치하지 않습니다",
  "transactionAmount": 15000,
  "receiptAmount": 15500
}
```

### 3.3 연결 해제

**DELETE** `/api/transactions/{transactionId}/link-receipt`

거래 내역과 영수증의 연결을 해제합니다.

**Success Response (200):**
```json
{
  "success": true,
  "message": "연결이 해제되었습니다"
}
```

### 3.4 직접 찾기 (영수증 검색)

**GET** `/api/receipts/search`

직접 찾기 기능에서 사용하는 영수증 검색 API입니다.

**Query Parameters:**
- `q` (optional): 검색어 (storeName 검색)
- `startDate` (optional): 시작 날짜
- `endDate` (optional): 종료 날짜
- `minAmount` (optional): 최소 금액
- `maxAmount` (optional): 최대 금액
- `unlinkedOnly` (optional): 연결되지 않은 것만 (기본값: true)
- `limit` (optional): 최대 결과 수 (기본값: 100)

**Response:**
```json
{
  "data": [
    {
      "id": 123,
      "paidAt": "2024-01-15T14:30:00Z",
      "totalPrice": 15000,
      "storeName": "카페 라떼",
      "transactionId": null,
      "imageUrl": "/uploads/receipts/123.jpg"
    }
  ],
  "total": 1
}
```

## 4. 에러 처리

### 4.1 이미 연결된 영수증

**케이스**: 영수증이 이미 다른 거래에 연결된 경우

**처리**: 409 Conflict 에러 반환 + 연결된 거래 정보 제공

```typescript
if (receipt.transactionId && receipt.transactionId !== transactionId) {
  const linkedTransaction = await findTransaction(receipt.transactionId);
  return {
    status: 409,
    error: "이미 연결된 영수증입니다",
    linkedTransactionId: receipt.transactionId,
    linkedTransactionDate: linkedTransaction.date
  };
}
```

### 4.2 금액 불일치

**케이스**: 거래 금액과 영수증 금액이 다른 경우

**처리**:
- 매칭 후보 조회 시: 결과에서 제외
- 직접 연결 시도 시: 400 Bad Request 에러

```typescript
if (transaction.amount !== receipt.totalPrice) {
  return {
    status: 400,
    error: "금액이 일치하지 않습니다",
    transactionAmount: transaction.amount,
    receiptAmount: receipt.totalPrice
  };
}
```

### 4.3 날짜 범위 초과

**케이스**: 날짜 차이가 6개월을 초과하는 경우

**처리**: 매칭 후보에서 제외 (에러는 아님)

```typescript
const sixMonthsInMs = 6 * 30 * 24 * 60 * 60 * 1000;
const dateDiff = Math.abs(transaction.date.getTime() - receipt.paidAt.getTime());

if (dateDiff > sixMonthsInMs) {
  // 후보에서 제외
}
```

### 4.4 필수 필드 누락

**케이스**: 금액이나 날짜가 없는 경우

**처리**: 400 Bad Request 에러

```typescript
if (!receipt.totalPrice || !receipt.paidAt) {
  return {
    status: 400,
    error: "필수 필드가 누락되었습니다",
    missing: ["totalPrice", "paidAt"].filter(f => !receipt[f])
  };
}
```

### 4.5 이름 누락

**케이스**: 영수증에 `storeName`이 없는 경우

**처리**: 연결 후 거래 내역의 `name`으로 영수증 업데이트

```typescript
if (!receipt.storeName && transaction.name) {
  await updateReceipt(receipt.id, {
    storeName: transaction.name
  });
}
```

## 5. 삭제 처리

### 5.1 영수증 삭제 (Soft Delete)

```typescript
// Receipt 엔티티에 deletedAt 컬럼 추가
@Column({ name: "deleted_at", nullable: true })
deletedAt: Date | null;

// 삭제 시
receipt.deletedAt = new Date();
await receiptRepo.save(receipt);

// 조회 시 자동 필터링
@Entity("receipts")
export class Receipt {
  // ...

  // Global scope 적용
  @BeforeFind()
  static excludeDeleted(options: FindOptions) {
    options.where = {
      ...options.where,
      deletedAt: IsNull()
    };
  }
}
```

### 5.2 거래 내역 삭제 (Hard Delete)

```typescript
// 거래 내역은 바로 삭제
await transactionRepo.delete(id);

// 연결된 영수증의 transactionId를 NULL로 설정
if (transaction.receiptId) {
  await receiptRepo.update(transaction.receiptId, {
    transactionId: null
  });
}
```

### 5.3 CASCADE 처리

```typescript
// Receipt → Transaction 관계
@ManyToOne(() => Transaction, { nullable: true, onDelete: "SET NULL" })
transaction: Transaction | null;

// 거래가 삭제되면 영수증의 transactionId가 자동으로 NULL
```

## 6. UI 기능

### 6.1 자동 매칭 제안

- 거래 내역 상세 페이지에서 "연결 가능한 영수증" 섹션 표시
- 금액이 일치하고 날짜가 가까운 순서대로 최대 5개 표시
- 클릭 한 번으로 연결 가능

### 6.2 직접 찾기

- "직접 찾기" 버튼 클릭 시 모달 오픈
- 검색 필터:
  - 상호명 검색
  - 날짜 범위
  - 금액 범위
- 다중 선택 가능 (여러 영수증을 한 번에 보기)
- 이미 연결된 영수증은 비활성화/숨김 처리

### 6.3 연결 표시

```typescript
// 거래 내역에서
<div className="receipt-link">
  {transaction.receiptId && (
    <>
      <img src={receipt.imageUrl} alt="영수증" />
      <span>영수증 ID: {transaction.receiptId}</span>
    </>
  )}
</div>

// 영수증에서
<div className="transaction-link">
  {receipt.transactionId && (
    <span>거래 ID: {receipt.transactionId}</span>
  )}
</div>
```

## 7. 성능 최적화

### 7.1 인덱스

```sql
-- 매칭 후보 조회 성능 향상
CREATE INDEX idx_receipts_amount_date ON receipts(total_price, paid_at)
  WHERE deleted_at IS NULL AND transaction_id IS NULL;

CREATE INDEX idx_transactions_amount_date ON transactions(amount, date)
  WHERE receipt_id IS NULL;

-- Soft delete 필터링
CREATE INDEX idx_receipts_deleted_at ON receipts(deleted_at);
```

### 7.2 쿼리 최적화

```typescript
// 매칭 후보 조회 시 서브쿼리 사용
const candidates = await receiptRepo
  .createQueryBuilder("r")
  .where("r.totalPrice = :amount", { amount: transaction.amount })
  .andWhere("r.transactionId IS NULL")
  .andWhere("r.deletedAt IS NULL")
  .andWhere(
    "ABS(TIMESTAMPDIFF(SECOND, r.paidAt, :date)) <= :maxDiff",
    {
      date: transaction.date,
      maxDiff: 6 * 30 * 24 * 60 * 60 // 6 months in seconds
    }
  )
  .orderBy("ABS(TIMESTAMPDIFF(SECOND, r.paidAt, :date))", "ASC")
  .limit(50)
  .getMany();
```

## 8. 테스트 케이스

### 8.1 정상 케이스

- [ ] 금액 일치, 당일 거래 → 매칭 성공
- [ ] 금액 일치, 3일 차이 → 매칭 성공
- [ ] 금액 일치, 3개월 차이 → 매칭 성공
- [ ] 여러 후보 중 날짜 가까운 순 정렬 확인

### 8.2 에러 케이스

- [ ] 금액 불일치 → 후보에서 제외
- [ ] 7개월 차이 → 후보에서 제외
- [ ] 이미 연결된 영수증 → 409 에러
- [ ] 필수 필드 누락 → 400 에러

### 8.3 엣지 케이스

- [ ] 영수증 storeName 없음 → 거래 name으로 업데이트
- [ ] 영수증 soft delete → 후보에서 제외
- [ ] 거래 삭제 → 영수증 transactionId NULL
- [ ] 동일 금액, 동일 날짜 여러 건 → 모두 후보로 표시

## 9. 마이그레이션 가이드

### 9.1 Receipt 테이블 수정

```sql
-- deletedAt 컬럼 추가
ALTER TABLE receipts ADD COLUMN deleted_at TIMESTAMP NULL;

-- displayId 컬럼 추가 (선택)
ALTER TABLE receipts ADD COLUMN display_id VARCHAR(50) NULL;

-- 인덱스 추가
CREATE INDEX idx_receipts_deleted_at ON receipts(deleted_at);
```

### 9.2 Transaction 테이블 수정

```sql
-- displayId 컬럼 추가 (선택)
ALTER TABLE transactions ADD COLUMN display_id VARCHAR(50) NULL;
```

## 10. 참고사항

- 점수 시스템은 사용하지 않음 (날짜 차이로만 정렬)
- 이름 정규화는 하지 않음 (입력 그대로 저장)
- displayId는 UI에 직접 표시하지 않음 (연결 정보에만 ID 표시)
- 금액 일치는 필수 조건 (예외 없음)
- 최대 날짜 범위는 6개월 (고정값)
