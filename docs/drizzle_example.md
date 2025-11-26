# Drizzle ORM 사용 예시 - upload.ts 리팩토링

## 현재 코드 (Raw SQL)

```typescript
// 현재: src/routes/api/receipts/upload.ts
const result = db
  .prepare(
    `INSERT INTO receipts 
    (vendor_id, category_id, total, currency, paid_at, payment_method, memo, status, source, 
     file_path, thumbnail_path, ocr_engine, ocr_status, ocr_raw_text, ocr_fields_json, ocr_conf_json,
     file_hash, dup_group_key, is_dup_suspect, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
  .run(
    null, // vendor_id
    null, // category_id
    0, // total
    'KRW',
    now, // paid_at
    null, // payment_method
    null, // memo
    'parsed', // status
    'upload', // source
    `/uploads/${filename}`, // file_path
    `/uploads/thumbnails/${filename}`, // thumbnail_path
    null, // ocr_engine
    'pending', // ocr_status
    null, // ocr_raw_text
    null, // ocr_fields_json
    null, // ocr_conf_json
    fileHash, // file_hash
    null, // dup_group_key
    0, // is_dup_suspect
    now,
    now
  )
```

**문제점:**
- 필드 순서가 헷갈림
- 타입 안전성 없음
- 가독성 떨어짐
- 필드 추가/제거 시 실수 가능

---

## Drizzle ORM으로 개선

### 1. 스키마 정의 (`src/lib/db-schema.ts`)

```typescript
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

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
  source: text('source'),
  file_path: text('file_path'),
  thumbnail_path: text('thumbnail_path'),
  ocr_engine: text('ocr_engine'),
  ocr_status: text('ocr_status'),
  ocr_raw_text: text('ocr_raw_text'),
  ocr_fields_json: text('ocr_fields_json'),
  ocr_conf_json: text('ocr_conf_json'),
  file_hash: text('file_hash'),
  dup_group_key: text('dup_group_key'),
  is_dup_suspect: integer('is_dup_suspect').notNull().default(0),
  last_action: text('last_action'),
  last_action_by: text('last_action_by'),
  last_action_at: text('last_action_at'),
  created_at: text('created_at').notNull().default(sql`(datetime('now'))`),
  updated_at: text('updated_at').notNull().default(sql`(datetime('now'))`),
})

export const vendors = sqliteTable('vendors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  biz_number: text('biz_number'),
  created_at: text('created_at').notNull(),
  updated_at: text('updated_at').notNull(),
})

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  parent_id: integer('parent_id').references(() => categories.id),
  created_at: text('created_at').notNull(),
  updated_at: text('updated_at').notNull(),
})
```

### 2. DB 연결 설정 (`src/lib/db-drizzle.ts`)

```typescript
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { getDb } from './db'
import * as schema from './db-schema'

export const db = drizzle(getDb(), { schema })

export type Database = typeof schema
```

### 3. 리팩토링된 upload.ts

```typescript
import { createFileRoute } from '@tanstack/react-router'
import { db } from '@/lib/db-drizzle'
import { receipts } from '@/lib/db-schema'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

export const Route = createFileRoute('/api/receipts/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file || !file.type.startsWith('image/')) {
          return Response.json({ error: 'Invalid file type' }, { status: 400 })
        }

        // 업로드 디렉토리 생성
        const uploadsDir = join(process.cwd(), 'uploads')
        const thumbnailsDir = join(process.cwd(), 'uploads', 'thumbnails')
        await mkdir(uploadsDir, { recursive: true })
        await mkdir(thumbnailsDir, { recursive: true })

        // 파일 읽기
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // 파일 해시 생성
        const fileHash = createHash('sha256').update(buffer).digest('hex')

        // 파일명 생성
        const timestamp = Date.now()
        const filename = `${timestamp}-${fileHash.substring(0, 8)}.webp`
        const filePath = join(uploadsDir, filename)
        const thumbnailPath = join(thumbnailsDir, filename)

        // sharp로 이미지 처리
        const image = sharp(buffer)
        const metadata = await image.metadata()

        // 원본 이미지를 WebP로 변환
        const originalWebP = await image.clone().webp({ quality: 85 }).toBuffer()

        // 썸네일: 원본 크기의 50%로 리사이징
        const thumbnailWidth = Math.round((metadata.width || 1000) * 0.5)
        const thumbnailHeight = Math.round((metadata.height || 1000) * 0.5)
        const thumbnailWebP = await image
          .clone()
          .resize(thumbnailWidth, thumbnailHeight, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 75 })
          .toBuffer()

        // 파일 저장
        await writeFile(filePath, originalWebP)
        await writeFile(thumbnailPath, thumbnailWebP)

        const now = new Date().toISOString()

        // ✨ Drizzle ORM으로 INSERT (가독성 향상!)
        const [receipt] = await db
          .insert(receipts)
          .values({
            vendor_id: null,
            category_id: null,
            total: 0,
            currency: 'KRW',
            paid_at: now,
            payment_method: null,
            memo: null,
            status: 'parsed',
            source: 'upload',
            file_path: `/uploads/${filename}`,
            thumbnail_path: `/uploads/thumbnails/${filename}`,
            ocr_engine: null,
            ocr_status: 'pending',
            ocr_raw_text: null,
            ocr_fields_json: null,
            ocr_conf_json: null,
            file_hash: fileHash,
            dup_group_key: null,
            is_dup_suspect: 0,
            last_action: null,
            last_action_by: null,
            last_action_at: null,
            created_at: now,
            updated_at: now,
          })
          .returning()

        return Response.json(receipt, { status: 201 })
      },
    },
  },
})
```

---

## 개선 효과

### ✅ 가독성 향상
- 필드명이 명확하게 보임
- 순서에 신경 쓸 필요 없음
- 타입 안전성 보장

### ✅ 유지보수성 향상
- 필드 추가/제거 시 타입 에러로 실수 방지
- 자동완성 지원
- 리팩토링 안전

### ✅ 코드 간결성
- `?` 플레이스홀더 관리 불필요
- 객체 형태로 직관적

---

## 다른 쿼리 예시

### SELECT with JOIN

**Before (Raw SQL):**
```typescript
const receipts = db
  .prepare(
    `SELECT r.*, 
           v.name as vendor_name,
           c.name as category_name
    FROM receipts r
    LEFT JOIN vendors v ON r.vendor_id = v.id
    LEFT JOIN categories c ON r.category_id = c.id
    WHERE r.status = ?
    ORDER BY r.paid_at DESC`
  )
  .all(status) as ReceiptWithRelations[]
```

**After (Drizzle):**
```typescript
import { eq, desc } from 'drizzle-orm'

const receipts = await db
  .select({
    id: receipts.id,
    total: receipts.total,
    paid_at: receipts.paid_at,
    vendor_name: vendors.name,
    category_name: categories.name,
    // 필요한 필드만 선택
  })
  .from(receipts)
  .leftJoin(vendors, eq(receipts.vendor_id, vendors.id))
  .leftJoin(categories, eq(receipts.category_id, categories.id))
  .where(eq(receipts.status, status))
  .orderBy(desc(receipts.paid_at))
```

### UPDATE

**Before:**
```typescript
db.prepare(
  `UPDATE receipts SET
   vendor_id = ?, category_id = ?, total = ?, currency = ?, paid_at = ?,
   payment_method = ?, memo = ?, status = ?, updated_at = ?
   WHERE id = ?`
).run(
  body.vendor_id ?? null,
  body.category_id ?? null,
  body.total ?? 0,
  body.currency ?? 'KRW',
  body.paid_at ?? new Date().toISOString(),
  body.payment_method ?? null,
  body.memo ?? null,
  body.status ?? 'parsed',
  now,
  params.id
)
```

**After:**
```typescript
import { eq } from 'drizzle-orm'

await db
  .update(receipts)
  .set({
    vendor_id: body.vendor_id ?? null,
    category_id: body.category_id ?? null,
    total: body.total ?? 0,
    currency: body.currency ?? 'KRW',
    paid_at: body.paid_at ?? new Date().toISOString(),
    payment_method: body.payment_method ?? null,
    memo: body.memo ?? null,
    status: body.status ?? 'parsed',
    updated_at: now,
  })
  .where(eq(receipts.id, params.id))
```

---

## 설치 및 설정

```bash
# 패키지 설치
pnpm add drizzle-orm better-sqlite3
pnpm add -D drizzle-kit

# drizzle.config.ts 생성
import type { Config } from 'drizzle-kit'

export default {
  schema: './src/lib/db-schema.ts',
  out: './drizzle',
  driver: 'better-sqlite',
  dbCredentials: {
    url: './database.sqlite',
  },
} satisfies Config

# 마이그레이션 생성 (선택사항)
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

