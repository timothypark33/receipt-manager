# Step 1. 요구사항 정의

## 1. 개요
- **프로젝트**: rm2 (Next.js 기반)
- **목표**: `npm`에서 `yarn`으로 패키지 매니저 전환 및 `typeorm` + `better-sqlite3` 연동
- **작성일**: 2025-11-26

## 2. 상세 요구사항

### 2.1 패키지 매니저 전환
- 기존 `package-lock.json` 삭제
- `yarn`을 사용하여 의존성 재설치 및 관리
- `node_modules` 재생성

### 2.2 데이터베이스 설정
- **ORM**: `typeorm`
- **Driver**: `better-sqlite3` (SQLite)
- **DB File**: 프로젝트 루트의 `database.sqlite` (예정)
- **설정 파일**: `src/data-source.ts` 또는 `lib/data-source.ts` (Next.js 구조에 맞게 배치)
- **동기화**: 개발 편의를 위해 `synchronize: true` 설정 (프로덕션 시 변경 필요)

### 2.3 기능 검증 (PoC)
- **테스트 엔티티**: `User` (id, name, email)
- **테스트 페이지**: DB 연결 여부를 확인하고 샘플 데이터를 조회하여 화면에 표시
- **환경**: Next.js App Router (Server Components) 활용

## 3. 제약 사항
- Next.js의 Server Components 환경에서 TypeORM 초기화가 중복되지 않도록 싱글톤 패턴 등 주의 필요
- `better-sqlite3`는 네이티브 모듈이므로 빌드/배포 시 환경 호환성 체크 필요 (현재는 로컬 개발 환경 우선)

## 4. 완료 기준
- `yarn install` 성공
- `yarn dev` 실행 시 에러 없음
- 접속 시 SQLite DB 파일 생성됨
- 테스트 페이지에서 DB 데이터 조회 성공



