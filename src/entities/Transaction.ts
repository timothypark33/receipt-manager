import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { TransactionReceiptLink } from "./TransactionReceiptLink";

@Entity("transactions")
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  date: string;

  @Column({ nullable: true })
  name: string;

  @Column({ type: "real", nullable: true })
  withdrawal: number | null;

  @Column({ type: "real", nullable: true })
  deposit: number | null;

  @Column({ name: "major_category", nullable: true })
  majorCategory: string;

  @Column({ name: "middle_category", nullable: true })
  middleCategory: string;

  @Column({ name: "minor_category", nullable: true })
  minorCategory: string;

  @Column({ name: "source_file", nullable: true })
  sourceFile: string;

  @Column({ name: "raw_row", nullable: true })
  rawRow: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @OneToMany(() => TransactionReceiptLink, (link) => link.transaction)
  receiptLinks: TransactionReceiptLink[];
}

