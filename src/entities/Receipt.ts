import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinColumn,
  JoinTable,
} from "typeorm";
import { Vendor } from "./Vendor";
import { Category } from "./Category";
import { Tag } from "./Tag";
import { TransactionReceiptLink } from "./TransactionReceiptLink";

@Entity("receipts")
export class Receipt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "vendor_id", nullable: true })
  vendorId: number | null;

  @ManyToOne(() => Vendor, (vendor) => vendor.receipts, { nullable: true })
  @JoinColumn({ name: "vendor_id" })
  vendor: Vendor | null;

  @Column({ name: "category_id", nullable: true })
  categoryId: number | null;

  @ManyToOne(() => Category, (category) => category.receipts, { nullable: true })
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

  // 추가 필드 (receipt_edit_requirements.md 기반)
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

  // 관계
  @ManyToMany(() => Tag, (tag) => tag.receipts)
  @JoinTable({
    name: "receipt_tags",
    joinColumn: { name: "receipt_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tag_id", referencedColumnName: "id" },
  })
  tags: Tag[];

  @OneToMany(() => TransactionReceiptLink, (link) => link.receipt)
  transactionLinks: TransactionReceiptLink[];
}

