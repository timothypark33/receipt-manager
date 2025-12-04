# 영수증-거래 내역 연결 기능 마이그레이션

영수증과 거래 내역을 연결하는 기능을 추가하기 위한 데이터베이스 마이그레이션 가이드입니다.

## 1. 마이그레이션 개요

### 추가되는 컬럼

**receipts 테이블**:
- `deleted_at` (TIMESTAMP NULL) - Soft delete 지원
- `transaction_id` (INTEGER NULL) - 연결된 거래 내역 ID
- `display_id` (VARCHAR(50) NULL) - 표시용 ID

**transactions 테이블**:
- `receipt_id` (INTEGER NULL) - 연결된 영수증 ID
- `display_id` (VARCHAR(50) NULL) - 표시용 ID

### 추가되는 인덱스

성능 최적화를 위한 인덱스:
- `idx_receipts_deleted_at` - Soft delete 필터링
- `idx_receipts_transaction_id` - 거래 조회
- `idx_receipts_amount_date` - 매칭 후보 검색
- `idx_transactions_receipt_id` - 영수증 조회
- `idx_transactions_amount_date` - 매칭 후보 검색

## 2. 마이그레이션 실행

### SQLite (개발/프로덕션)

```bash
# SQLite CLI 접속
sqlite3 data/rm2.db

# SQL 실행
.read scripts/add-receipt-transaction-link.sql
```

또는 직접 SQL 실행:

```sql
-- Receipt 테이블에 컬럼 추가
ALTER TABLE receipts ADD COLUMN deleted_at TIMESTAMP NULL;
ALTER TABLE receipts ADD COLUMN transaction_id INTEGER NULL;
ALTER TABLE receipts ADD COLUMN display_id VARCHAR(50) NULL;

-- Transaction 테이블에 컬럼 추가
ALTER TABLE transactions ADD COLUMN receipt_id INTEGER NULL;
ALTER TABLE transactions ADD COLUMN display_id VARCHAR(50) NULL;

-- 인덱스 추가 (성능 최적화)
CREATE INDEX idx_receipts_deleted_at ON receipts(deleted_at);
CREATE INDEX idx_receipts_transaction_id ON receipts(transaction_id);

-- SQLite에서 WHERE 절이 있는 인덱스는 지원하지 않으므로 일반 인덱스 생성
CREATE INDEX idx_receipts_amount_date ON receipts(total, paid_at);
CREATE INDEX idx_transactions_amount_date ON transactions(date);

CREATE INDEX idx_transactions_receipt_id ON transactions(receipt_id);
```

### 주의사항

1. **백업 필수**: 마이그레이션 전에 데이터베이스 백업
   ```bash
   cp data/rm2.db data/rm2.db.backup.$(date +%Y%m%d_%H%M%S)
   ```

2. **TypeORM 자동 마이그레이션**:
   - 개발 환경에서는 서버 시작 시 자동으로 컬럼이 추가됩니다
   - 프로덕션에서는 수동 마이그레이션 권장

3. **기존 데이터**:
   - 기존 레코드의 새 컬럼들은 모두 NULL
   - 연결 기능은 새로운 거래부터 사용 가능

## 3. 마이그레이션 확인

### 테이블 구조 확인

```sql
-- Receipts 테이블 확인
PRAGMA table_info(receipts);

-- Transactions 테이블 확인
PRAGMA table_info(transactions);

-- 인덱스 확인
SELECT name FROM sqlite_master
WHERE type='index'
AND (tbl_name='receipts' OR tbl_name='transactions');
```

### 예상 결과

```
-- receipts 테이블에 추가된 컬럼
deleted_at | TIMESTAMP | 1 | |
transaction_id | INTEGER | 1 | |
display_id | VARCHAR(50) | 1 | |

-- transactions 테이블에 추가된 컬럼
receipt_id | INTEGER | 1 | |
display_id | VARCHAR(50) | 1 | |

-- 생성된 인덱스
idx_receipts_deleted_at
idx_receipts_transaction_id
idx_receipts_amount_date
idx_transactions_receipt_id
idx_transactions_amount_date
```

## 4. 롤백 (필요 시)

마이그레이션을 롤백해야 하는 경우:

```sql
-- SQLite는 ALTER TABLE DROP COLUMN을 지원하지 않으므로
-- 백업에서 복원하는 것이 더 안전합니다

-- 백업에서 복원
cp data/rm2.db.backup.YYYYMMDD_HHMMSS data/rm2.db
```

또는 새 테이블을 만들어 데이터 복사:

```sql
-- 1. 새 테이블 생성 (이전 구조)
CREATE TABLE receipts_backup AS
SELECT id, vendor_id, category_id, total, currency, paid_at,
       payment_method, memo, status, source, file_path, thumbnail_path,
       ocr_engine, ocr_status, ocr_raw_text, ocr_fields_json, ocr_conf_json,
       file_hash, dup_group_key, is_dup_suspect, last_action, last_action_by,
       last_action_at, category_major, category_middle, category_minor,
       spender, has_physical_receipt, is_valid_receipt, created_at, updated_at
FROM receipts;

-- 2. 기존 테이블 삭제
DROP TABLE receipts;

-- 3. 백업 테이블 이름 변경
ALTER TABLE receipts_backup RENAME TO receipts;

-- 4. 인덱스 재생성 (필요한 경우)
```

## 5. 기능 테스트

마이그레이션 후 다음 기능들을 테스트하세요:

### 5.1 매칭 후보 조회
```bash
curl http://localhost:3000/api/transactions/1/receipt-candidates
```

### 5.2 영수증 연결
```bash
curl -X POST http://localhost:3000/api/transactions/1/link-receipt \
  -H "Content-Type: application/json" \
  -d '{"receiptId": 123}'
```

### 5.3 연결 해제
```bash
curl -X DELETE http://localhost:3000/api/transactions/1/link-receipt
```

### 5.4 영수증 검색
```bash
curl "http://localhost:3000/api/receipts/search?minAmount=15000&maxAmount=15000&unlinkedOnly=true"
```

## 6. UI 기능 확인

1. 거래 내역 페이지 (`/transactions`)에서 거래 클릭
2. 상세 모달에서 "연결 가능한 영수증" 섹션 확인
3. 영수증 연결 테스트
4. "직접 찾기" 버튼으로 검색 기능 테스트
5. 연결 해제 테스트

## 7. 문제 해결

### 컬럼이 이미 존재하는 경우
```
Error: duplicate column name: deleted_at
```

해결: 이미 마이그레이션이 완료되었습니다. 스킵하세요.

### 인덱스 생성 실패
```
Error: index already exists: idx_receipts_deleted_at
```

해결: 인덱스가 이미 존재합니다. 스킵하세요.

### TypeORM 동기화 문제
```
Error: SQLITE_ERROR: no such column: deleted_at
```

해결:
1. 서버 재시작
2. 수동으로 마이그레이션 SQL 실행
3. TypeORM synchronize 옵션 확인

## 8. 성능 모니터링

마이그레이션 후 성능 확인:

```sql
-- 매칭 후보 쿼리 성능 확인
EXPLAIN QUERY PLAN
SELECT * FROM receipts
WHERE total = 15000
  AND transaction_id IS NULL
  AND deleted_at IS NULL
ORDER BY ABS((julianday(paid_at) - julianday('2024-01-15')) * 86400)
LIMIT 50;

-- 인덱스 사용 확인
-- "USING INDEX idx_receipts_amount_date" 메시지 확인
```

## 9. 참고 문서

- [거래-영수증 매칭 규칙](../conventions/transaction_convention.md)
- [API 명세](../conventions/transaction_convention.md#3-api-명세)
- [데이터 모델](./data_model.md)
