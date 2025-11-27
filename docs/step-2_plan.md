# Step 2. 계획 수립

## 1. 기술 스택 선정
| 구분 | 선택 | 근거 |
|------|------|------|
| **Framework** | Next.js 15 (App Router) | 기존 프로젝트 환경 유지 |
| **Package Manager** | **Yarn** | 사용자 요청 (npm → yarn 전환) |
| **ORM** | **TypeORM** | 성숙한 생태계, 데코레이터 기반의 직관적인 모델링 |
| **Driver** | **better-sqlite3** | Node.js 환경에서 가장 빠른 SQLite 드라이버, 동기식 API 지원 |
| **Metadata** | reflect-metadata | TypeORM 데코레이터 동작 필수 의존성 |

## 2. 시스템 아키텍처 (DB Access)
```mermaid
graph TD
    Client[Browser] --> Page[Server Component / page.tsx]
    Page --> DB[DB Singleton Instance]
    DB --> SQLite[(database.sqlite)]
    
    subgraph "Data Layer"
        DataSource[AppDataSource]
        Entity[User Entity]
    end
```

- **Singleton Pattern**: Next.js 개발 환경(Hot Reload)에서 DB 연결이 중복 생성되는 것을 방지하기 위해 전역 객체(`globalThis`)에 DataSource 인스턴스를 캐싱하여 재사용.

## 3. 작업 분할 (WBS)

### 3-1. 패키지 매니저 전환 및 의존성 설치
- `package-lock.json` 및 `node_modules` 제거
- `yarn` 초기화 및 기존 패키지 설치
- DB 관련 패키지 설치 (`typeorm`, `better-sqlite3`, `reflect-metadata`)
- `tsconfig.json` 설정 (`experimentalDecorators`, `emitDecoratorMetadata` 활성화)

### 3-2. 데이터베이스 설정 및 엔티티 생성
- `src/lib/db.ts` (또는 `data-source.ts`) 작성: DB 연결 초기화 로직
- `src/entities/User.ts` 작성: 테스트용 엔티티
- 싱글톤 패턴 적용

### 3-3. UI 연동 및 테스트
- `app/db-test/page.tsx` 생성
- DB 연결 확인 및 데이터 삽입/조회 로직 구현
- 화면 렌더링 확인

## 4. 리스크 및 대응
- **Next.js Server Components와 TypeORM 호환성**:
  - *대응*: TypeORM은 주로 서버 사이드에서 초기화되므로, `lib/db.ts`를 통해 서버 컴포넌트에서만 import하여 사용하도록 강제 (Next.js의 `server-only` 패키지 활용 고려).
- **Native Module (better-sqlite3) 빌드**:
  - *대응*: 로컬 OS(macOS)에 맞는 바이너리 컴파일 확인. 배포 시에는 해당 환경에 맞는 빌드 과정 필요.

## 5. 일정
- Step 3-1 ~ 3-3 순차 진행 (Dev-Executor)



