import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("transactions")
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  date: string;

  @Column({ nullable: true, default: "" })
  name: string;

  @Column({ type: "real", nullable: true })
  withdrawal: number | null;

  @Column({ type: "real", nullable: true })
  deposit: number | null;

  @Column({ name: "major_category", nullable: true, default: "" })
  majorCategory: string;

  @Column({ name: "middle_category", nullable: true, default: "" })
  middleCategory: string;

  @Column({ name: "minor_category", nullable: true, default: "" })
  minorCategory: string;

  @Column({ name: "source_file", nullable: true, default: "" })
  sourceFile: string;

  @Column({ name: "raw_row", nullable: true, default: "" })
  rawRow: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  // 영수증 연결
@Column({ name: "receipt_id", type: "integer", nullable: true })
  receiptId: number | null;

  // 표시용 ID (선택)
  @Column({ name: "display_id", nullable: true, default: "" })
  displayId: string;
}
