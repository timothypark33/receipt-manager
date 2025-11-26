import "reflect-metadata";
import { DataSource } from "typeorm";
import {
  User,
  Vendor,
  Category,
  Tag,
  Receipt,
  Transaction,
  TransactionReceiptLink,
} from "../entities";

const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "database.sqlite",
  synchronize: true, // 개발 환경용. 프로덕션에서는 false로 변경 필요
  logging: false,
  entities: [
    User,
    Vendor,
    Category,
    Tag,
    Receipt,
    Transaction,
    TransactionReceiptLink,
  ],
});

// Next.js Hot Reload 시 중복 초기화 방지를 위한 싱글톤 패턴
const globalForDb = globalThis as unknown as {
  dataSource: DataSource | undefined;
};

export async function getDataSource(): Promise<DataSource> {
  if (globalForDb.dataSource?.isInitialized) {
    return globalForDb.dataSource;
  }

  await AppDataSource.initialize();
  globalForDb.dataSource = AppDataSource;

  return AppDataSource;
}

export { AppDataSource };
