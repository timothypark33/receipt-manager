# RM2 - 영수증 & 거래 관리 시스템

통장 이체 내역과 영수증을 한 곳에서 관리하는 웹 애플리케이션입니다.

## 주요 기능

- 📄 **거래 내역 관리**: CSV 업로드 및 거래 내역 조회
- 🧾 **영수증 갤러리**: 영수증 이미지 업로드 및 갤러리/테이블 뷰
- 🤖 **AI 자동채우기**: Gemini/Groq API를 활용한 영수증 OCR 및 자동 입력
- 📊 **월별 요약**: 카테고리별 지출 분석 리포트
- 🏷️ **태그 관리**: 영수증 태그 생성 및 관리
- 📁 **계층 카테고리**: 대분류 > 중분류 > 소분류 구조

## 기술 스택

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite (better-sqlite3) + TypeORM
- **State Management**: React Query (TanStack Query)
- **AI/OCR**: Google Gemini API, Groq API
- **Form**: React Hook Form

## 시작하기

### 1. 의존성 설치

```bash
yarn install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 변수를 설정하세요:

```bash
# AI API Keys (선택사항)
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
```

### 3. 개발 서버 실행

```bash
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 프로젝트 구조

```
├── app/                    # Next.js App Router 페이지
│   ├── api/               # API 라우트
│   ├── receipts/          # 영수증 페이지
│   ├── transactions/      # 거래 내역 페이지
│   └── reports/           # 리포트 페이지
├── src/
│   ├── components/        # React 컴포넌트
│   │   ├── features/     # 기능별 컴포넌트
│   │   ├── layout/        # 레이아웃 컴포넌트
│   │   ├── shared/        # 공유 컴포넌트
│   │   └── ui/            # UI 기본 컴포넌트
│   ├── entities/          # TypeORM 엔티티
│   ├── features/          # 기능별 API 및 훅
│   ├── hooks/             # 커스텀 훅
│   └── lib/                # 유틸리티 함수
└── docs/                  # 문서
```

## 주요 기능 상세

### 영수증 관리
- 이미지 업로드 (드래그 앤 드롭 지원)
- 갤러리/테이블 뷰 전환
- 엑셀 스타일 편집 모드 (다중 선택, 복사/붙여넣기)
- AI 자동채우기 (Gemini/Groq 선택 가능)

### AI OCR
- **Gemini 2.5 Flash**: Google의 멀티모달 AI 모델
- **Groq Llama 4**: 고속 추론 엔진
- 자동 추출: 가맹점, 금액, 결제일시, 용도, 카테고리

### 데이터베이스
- SQLite 기반 로컬 데이터베이스
- TypeORM으로 엔티티 관리
- Hot Reload 호환 싱글톤 패턴

## 라이선스

MIT
