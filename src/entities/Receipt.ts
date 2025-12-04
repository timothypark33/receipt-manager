import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from "typeorm";
import { Vendor } from "./Vendor";
import { Category } from "./Category";
import { Tag } from "./Tag";

@Entity("receipts")
export class Receipt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "vendor_id", nullable: true })
  vendorId: number | null;

  @ManyToOne(() => Vendor, { nullable: true })
  @JoinColumn({ name: "vendor_id" })
  vendor: Vendor | null;

  @Column({ name: "category_id", nullable: true })
  categoryId: number | null;

  @ManyToOne(() => Category, { nullable: true })
  @JoinColumn({ name: "category_id" })
  category: Category | null;

  @Column({ type: "real" })
  total: number;

  @Column({ default: "KRW" })
  currency: string;

  @Column({ name: "paid_at" })
  paidAt: string;

  @Column({ name: "payment_method", nullable: true })
  paymentMethod: string;

  @Column({ nullable: true })
  memo: string;

  @Column({ default: "parsed" })
  status: string;

  @Column({ nullable: true })
  source: string;

  @Column({ name: "file_path", nullable: true })
  filePath: string;

  @Column({ name: "thumbnail_path", nullable: true })
  thumbnailPath: string;

  // OCR 관련 필드
  @Column({ name: "ocr_engine", nullable: true })
  ocrEngine: string;

  @Column({ name: "ocr_status", nullable: true })
  ocrStatus: string;

  @Column({ name: "ocr_raw_text", nullable: true })
  ocrRawText: string;

  @Column({ name: "ocr_fields_json", nullable: true })
  ocrFieldsJson: string;

  @Column({ name: "ocr_conf_json", nullable: true })
  ocrConfJson: string;

  // 중복 감지 관련 필드
  @Column({ name: "file_hash", nullable: true })
  fileHash: string;

  @Column({ name: "dup_group_key", nullable: true })
  dupGroupKey: string;

  @Column({ name: "is_dup_suspect", default: 0 })
  isDupSuspect: number;

  // 액션 추적
  @Column({ name: "last_action", nullable: true })
  lastAction: string;

  @Column({ name: "last_action_by", nullable: true })
  lastActionBy: string;

  @Column({ name: "last_action_at", nullable: true })
  lastActionAt: string;

  // 카테고리 (대분류 > 중분류 > 소분류)
  @Column({ name: "category_major", nullable: true })
  categoryMajor: string;

  @Column({ name: "category_middle", nullable: true })
  categoryMiddle: string;

  @Column({ name: "category_minor", nullable: true })
  categoryMinor: string;

  // 추가 필드
  @Column({ nullable: true })
  spender: string;

  @Column({ name: "has_physical_receipt", default: 1 })
  hasPhysicalReceipt: number;

  @Column({ name: "is_valid_receipt", default: 1 })
  isValidReceipt: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  // Soft delete
  @Column({ name: "deleted_at", type: "datetime", nullable: true })
  deletedAt: Date | null;

  // 거래 내역 연결
  @Column({ name: "transaction_id", type: "integer", nullable: true })
  transactionId: number | null;

  // 표시용 ID (선택)
  @Column({ name: "display_id", type: "varchar", nullable: true, default: "" })
  displayId: string;

  // 태그 관계 (M:N)
  @ManyToMany(() => Tag)
  @JoinTable({
    name: "receipt_tags",
    joinColumn: { name: "receipt_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tag_id", referencedColumnName: "id" },
  })
  tags: Tag[];
}
