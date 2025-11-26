# OCR 파이프라인 설계

본 문서는 영수증 이미지 업로드 시 OCR을 처리하고
데이터를 최소한으로 구조화하여 저장하는 파이프라인을 정의한다.

---

# 1. 전체 흐름

1) 사용자 이미지 업로드
2) 서버에서 OCR API 호출
3) OCR 결과 저장 (`ocr_raw_text`, `ocr_fields_json`, `ocr_conf_json`)
4) 필드 자동 파싱(금액/날짜/가맹점)
5) Receipt 기본 필드에 채움
6) 신뢰도 낮으면 `needs_review` 상태
7) 수동 수정 후 `final`로 변경

---

# 2. OCR API 호출

외부 API 예시 (Google Vision / Naver OCR / Kakao OCR 등)

### 요청

- 이미지 바이너리
- 언어 = kor+eng

### 응답(JSON 예시)

```json
{
  "text": "... 전체 텍스트 ...",
  "amount": { "value": 18900, "confidence": 0.91 },
  "date": { "value": "2025-10-23", "confidence": 0.87 },
  "vendor": { "value": "정용훈식품", "confidence": 0.79 }
}
```

---

# 3. 자동 필드 매핑 로직

### 총액 추출

* OCR → `ocr_fields_json.amount.value`
* 신뢰도 < 0.6 → `needs_review`

### 날짜 추출

* OCR → ISO 문자열
* 없다면 `needs_review`

### 가맹점 추출

* OCR → vendor text
* vendors 테이블에서 동일·유사 텍스트 검색 가능 (선택)

### 기타

* 메모 또는 태그는 사람이 입력

---

# 4. 중복 검사(Dedup)

* `file_hash`(SHA256) 생성
* `dup_group_key` = `total + paid_at(YYYY-MM-DD) + vendor`
* 같은 키가 있으면 `is_dup_suspect = 1`

---

# 5. 상태 모델

| 상태           | 설명              |
| ------------ | --------------- |
| parsed       | OCR 자동 입력만 된 상태 |
| needs_review | 값이 의심스러운 상태     |
| final        | 사람이 검증 완료       |

---

# 6. 재실행(OCR Retry)

API: `POST /api/receipts/:id/ocr/retry`

흐름:

1. 기존 OCR 필드 덮어쓰기
2. `status = parsed`
3. 다시 리뷰 가능

