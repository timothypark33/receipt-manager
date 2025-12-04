# SQLite ORM/Query Builder 옵션 비교

현재 프로젝트는 `better-sqlite3`와 raw SQL을 사용하고 있습니다. 가독성과 유지보수성을 위해 ORM/Query Builder 도입을 고려할 수 있습니다.

## 추천 순위

### 1. **Drizzle ORM** ⭐ (가장 추천)

**설치:**
```bash
pnpm add drizzle-orm better-sqlite3
pnpm add -D drizzle-kit
```

**장점:**
- TypeScript-first, 완전한 타입 안전성
- 가볍고 빠름 (런타임 오버헤드 최소)
- SQL-like 쿼리 (학습 곡선 낮음)
- Raw SQL도 사용 가능
- 마이그레이션 지원 (drizzle-kit)
- better-sqlite3와 완벽 호환

**단점:**
- 비교적 새로운 라이브러리 (하지만 빠르게 성장 중)
- 스키마 정의 필요

**사용 예시:**
```typescript
// schema.ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const receipts = sqliteTable('receipts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  vendor_id: integer('vendor_id').references(() => vendors.id),
  category_id: integer('category_id').references(() => categories.id),
  total: real('total').notNull(),
  currency: text('currency').notNull().default('KRW'),
  paid_at: text('paid_at').notNull(),
  payment_method: text('payment_method'),
  memo: text('memo'),
  status: text('status').notNull().default('parsed'),
  // ... 나머지 필드
})

// 사용 예시
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { eq, like, and } from 'drizzle-orm'

const db = drizzle(getDb(), { schema })

// INSERT (가독성 향상!)
const result = await db.insert(receipts).values({
  vendor_id: null,
  category_id: null,
  total: 0,
  currency: 'KRW',
  paid_at: now,
  status: 'parsed',
  source: 'upload',
  file_path: `/uploads/${filename}`,
  thumbnail_path: `/uploads/thumbnails/${filename}`,
  // ...
}).returning()

// SELECT with JOIN (동적 쿼리도 가능)
const receipts = await db
  .select({
    id: receipts.id,
    total: receipts.total,
    vendorName: vendors.name,
    categoryName: categories.name,
  })
  .from(receipts)
  .leftJoin(vendors, eq(receipts.vendor_id, vendors.id))
  .leftJoin(categories, eq(receipts.category_id, categories.id))
  .where(
    and(
      search ? like(receipts.memo, `%${search}%`) : undefined,
      status ? eq(receipts.status, status) : undefined
    )
  )
  .orderBy(desc(receipts.paid_at))
```

---

### 2. **Kysely** (Type-safe SQL Query Builder)

**설치:**
```bash
pnpm add kysely better-sqlite3
```

**장점:**
- 완전한 타입 안전성
- SQL-like 쿼리 (SQL을 거의 그대로 작성)
- 가볍고 빠름
- 복잡한 쿼리도 쉽게 작성

**단점:**
- ORM이 아닌 Query Builder (관계 자동 로딩 없음)
- 스키마 타입 정의 필요

**사용 예시:**
```typescript
import { Kysely, SqliteDialect } from 'kysely'
import Database from 'better-sqlite3'

interface Database {
  receipts: Receipt
  vendors: Vendor
  categories: Category
}

const db = new Kysely<Database>({
  dialect: new SqliteDialect({
    database: getDb(),
  }),
})

// INSERT
const result = await db
  .insertInto('receipts')
  .values({
    vendor_id: null,
    total: 0,
    currency: 'KRW',
    paid_at: now,
    status: 'parsed',
    // ...
  })
  .returningAll()
  .executeTakeFirst()

// SELECT with JOIN
const receipts = await db
  .selectFrom('receipts')
  .leftJoin('vendors', 'receipts.vendor_id', 'vendors.id')
  .leftJoin('categories', 'receipts.category_id', 'categories.id')
  .select([
    'receipts.id',
    'receipts.total',
    'vendors.name as vendor_name',
    'categories.name as category_name',
  ])
  .where((eb) => 
    eb.and([
      search ? eb('receipts.memo', 'like', `%${search}%`) : undefined,
      status ? eb('receipts.status', '=', status) : undefined,
    ].filter(Boolean))
  )
  .orderBy('receipts.paid_at', 'desc')
  .execute()
```

---

### 3. **Prisma** (무거운 ORM)

**설치:**
```bash
pnpm add prisma @prisma/client
pnpm add -D prisma
```

**장점:**
- 강력한 기능 (자동 타입 생성, 마이그레이션)
- 널리 사용됨
- 좋은 문서화

**단점:**
- 무거움 (런타임 오버헤드)
- 설정 복잡
- better-sqlite3와 직접 호환 안 됨 (Prisma Client 사용)

**사용 예시:**
```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// INSERT
const receipt = await prisma.receipt.create({
  data: {
    total: 0,
    currency: 'KRW',
    paid_at: now,
    status: 'parsed',
    // ...
  },
})

// SELECT with relations
const receipts = await prisma.receipt.findMany({
  where: {
    memo: { contains: search },
    status: status,
  },
  include: {
    vendor: true,
    category: true,
    tags: true,
  },
  orderBy: { paid_at: 'desc' },
})
```

---

## 비교표

| 항목 | Drizzle ORM | Kysely | Prisma | Raw SQL |
|------|-------------|--------|--------|---------|
| 타입 안전성 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| 가독성 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| 성능 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 학습 곡선 | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 마이그레이션 | ⭐⭐⭐⭐ | ❌ | ⭐⭐⭐⭐⭐ | ❌ |
| 관계 로딩 | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| 번들 크기 | 작음 | 작음 | 큼 | 없음 |

---

## 추천: **Drizzle ORM**

현재 프로젝트 상황:
- ✅ `better-sqlite3` 사용 중
- ✅ TypeScript 사용
- ✅ 복잡한 JOIN 쿼리 많음
- ✅ 동적 쿼리 빌딩 필요

**Drizzle ORM이 가장 적합한 이유:**
1. `better-sqlite3`와 완벽 호환
2. 가볍고 빠름
3. SQL-like 쿼리로 기존 SQL 지식 활용 가능
4. 타입 안전성 보장
5. 마이그레이션 지원

---

## 마이그레이션 전략

기존 raw SQL을 Drizzle로 전환할 때:

1. **점진적 전환**: 한 파일씩 전환 (예: `upload.ts`부터)
2. **스키마 정의**: `src/lib/db-schema.ts`에 스키마 정의
3. **하이브리드 사용**: 복잡한 쿼리는 raw SQL 유지, 간단한 CRUD는 Drizzle 사용

