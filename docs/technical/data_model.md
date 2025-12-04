# 데이터 모델 정의서

본 문서는 웹서비스의 핵심 데이터 모델을 SQLite 기반으로 최소 구성으로 정의한다.

서비스 기능은 "거래 내역 정리", "월별 요약 자동 생성", "영수증 갤러리 + OCR + 수동 편집"이 핵심이다.

## 1. 전체 구조 (ERD 개요)

주요 엔터티는 다음 7개로 단순화한다.

- `receipts`: 영수증 데이터 + OCR 결과 + 중복 검사 + 메타데이터
- `vendors`: 가맹점 정보
- `categories`: 지출 카테고리(트리 구조 가능)
- `tags`: 사용자 정의 태그
- `receipt_tags`: 영수증–태그 연결(M:N)
- `transactions`: 계좌/카드 거래 기록(CSV 업로드)
- `transaction_receipt_links`: 거래–영수증 매칭 정보

### ERD

```mermaid
erDiagram
    receipts ||--o{ receipt_tags : tagged
    tags ||--o{ receipt_tags : has
    vendors ||--o{ receipts : has
    categories ||--o{ receipts : categorized
    transactions ||--o{ transaction_receipt_links : link
    receipts ||--o{ transaction_receipt_links : link
```

## 2. 테이블 상세 스키마

### 2.1 receipts (핵심)

| 필드                     | 설명                             |
| ---------------------- | ------------------------------ |
| id                     | PK                             |
| vendor_id              | vendors.id FK                  |
| category_id            | categories.id FK               |
| total                  | 금액                             |
| currency               | 기본 KRW                         |
| paid_at                | 결제시각(저장: UTC ISO8601, 해석: KST) |
| payment_method         | card/cash/transfer 등           |
| memo                   | 사용자 메모                         |
| status                 | parsed/needs_review/final      |
| source                 | upload/camera/email/manual     |
| file_path              | 원본 영수증 이미지                     |
| thumbnail_path         | 썸네일 이미지                        |
| ocr_engine             | 사용한 OCR API 이름                 |
| ocr_status             | pending/success/failed         |
| ocr_raw_text           | 전체 인식 텍스트                      |
| ocr_fields_json        | OCR로 추출된 필드(금액/날짜/가맹점) JSON    |
| ocr_conf_json          | confidence JSON                |
| file_hash              | 파일 해시(중복 용도)                   |
| dup_group_key          | 금액+날짜+가맹점 기반 키                 |
| is_dup_suspect         | 중복 의심 여부                       |
| last_action            | created/edited/ocr_update 등    |
| last_action_by         | system/user                    |
| last_action_at         | 시각                             |
| created_at, updated_at | 생성/수정 시간                       |

### 2.2 vendors

가맹점명만 관리하는 최소 구성

나중에 주소/사업자번호 확장 가능

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| name | 가맹점명 |
| biz_number | 사업자번호 (선택) |
| created_at, updated_at | 생성/수정 시간 |

### 2.3 categories

트리 구조(부모–자식)

월별 집계용

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| name | 카테고리명 |
| parent_id | 부모 카테고리 ID (NULL 가능) |
| created_at, updated_at | 생성/수정 시간 |

### 2.4 tags / receipt_tags

태그 정의 + 영수증-태그 연결(M:N)

**tags 테이블:**

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| name | 태그명 |
| color | 색상 코드 |
| created_at, updated_at | 생성/수정 시간 |

**receipt_tags 테이블:**

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| receipt_id | receipts.id FK |
| tag_id | tags.id FK |
| created_at | 생성 시간 |

### 2.5 transactions

CSV 임포트 기반 거래 테이블.

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| date | 거래일자 |
| name | 거래명 |
| withdrawal | 출금액 |
| deposit | 입금액 |
| major_category | 대분류 |
| middle_category | 중분류 |
| minor_category | 소분류 |
| source_file | 원본 CSV 파일명 |
| raw_row | 원본 행 데이터 (JSON) |
| created_at, updated_at | 생성/수정 시간 |

### 2.6 transaction_receipt_links

거래–영수증 매칭.

| 필드 | 설명 |
| ---- | ---- |
| id | PK |
| transaction_id | transactions.id FK |
| receipt_id | receipts.id FK |
| match_score | 매칭 점수 (0-100) |
| day_diff | 날짜 차이 (일) |
| amount_diff | 금액 차이 |
| linked_by | system/user |
| linked_at | 연결 시각 |

