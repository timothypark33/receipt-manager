import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { Transaction } from "./Transaction";
import { Receipt } from "./Receipt";

@Entity("transaction_receipt_links")
@Unique(["transactionId", "receiptId"])
export class TransactionReceiptLink {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "transaction_id" })
  transactionId: number;

  @ManyToOne(() => Transaction)
  @JoinColumn({ name: "transaction_id" })
  transaction: Transaction;

  @Column({ name: "receipt_id" })
  receiptId: number;

  @ManyToOne(() => Receipt)
  @JoinColumn({ name: "receipt_id" })
  receipt: Receipt;

  @Column({ name: "match_score", type: "real", nullable: true })
  matchScore: number | null;

  @Column({ name: "day_diff", type: "integer", nullable: true })
  dayDiff: number | null;

  @Column({ name: "amount_diff", type: "real", nullable: true })
  amountDiff: number | null;

  @Column({ name: "linked_by" })
  linkedBy: string;

  @Column({ name: "linked_at" })
  linkedAt: string;
}
