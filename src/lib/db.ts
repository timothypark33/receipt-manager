import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Vendor } from "../entities/Vendor";
import { Category } from "../entities/Category";
import { Tag } from "../entities/Tag";
import { Receipt } from "../entities/Receipt";
import { Transaction } from "../entities/Transaction";
import { TransactionReceiptLink } from "../entities/TransactionReceiptLink";

// 엔티티 배열 (Hot Reload 시 참조 유지를 위해 별도 정의)
const entities = [
  User,
  Vendor,
  Category,
  Tag,
  Receipt,
  Transaction,
  TransactionReceiptLink,
];

// Next.js Hot Reload 시 중복 초기화 방지를 위한 싱글톤 패턴
const globalForDb = globalThis as unknown as {
  dataSource: DataSource | undefined;
  dataSourcePromise: Promise<DataSource> | undefined;
};

function createDataSource() {
  return new DataSource({
    type: "better-sqlite3",
    database: "database.sqlite",
    synchronize: true,
    logging: process.env.NODE_ENV === "development" ? ["error", "warn"] : false,
    entities,
  });
}

export async function getDataSource(): Promise<DataSource> {
  // 이미 초기화 중이면 해당 Promise 반환 (동시 호출 방지)
  if (globalForDb.dataSourcePromise) {
    return globalForDb.dataSourcePromise;
  }

  // 이미 초기화된 DataSource가 있으면 메타데이터 확인
  if (globalForDb.dataSource?.isInitialized) {
    try {
      // Receipt 엔티티의 메타데이터가 있는지 확인
      globalForDb.dataSource.getMetadata(Receipt);
      return globalForDb.dataSource;
    } catch {
      // 메타데이터가 없으면 DataSource 재생성
      console.log("[DB] 메타데이터 손실 감지, DataSource 재생성...");
      try {
        await globalForDb.dataSource.destroy();
      } catch {
        // destroy 실패해도 계속 진행
      }
      globalForDb.dataSource = undefined;
    }
  }

  // 기존 DataSource가 있지만 초기화되지 않았으면 제거
  if (globalForDb.dataSource && !globalForDb.dataSource.isInitialized) {
    globalForDb.dataSource = undefined;
  }

  // 새 DataSource 생성 및 초기화
  const initPromise = (async () => {
    const dataSource = createDataSource();
    await dataSource.initialize();
    globalForDb.dataSource = dataSource;
    globalForDb.dataSourcePromise = undefined;
    console.log("[DB] DataSource 초기화 완료");
    return dataSource;
  })();

  globalForDb.dataSourcePromise = initPromise;
  return initPromise;
}
