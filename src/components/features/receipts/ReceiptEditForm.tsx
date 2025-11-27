"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Input, Textarea, Select, Toggle, Label, Button } from "@/src/components/ui";
import { useParseReceiptOcrMutation } from "@/src/features/receipts/mutations";
import { useCategories } from "@/src/hooks/utils/useCategories";
import type { Receipt } from "@/src/hooks/api/useReceipts";
import type { AIProvider } from "@/src/features/receipts/api/parseReceiptOcr";

interface ReceiptEditFormProps {
  receipt: Receipt;
  onSave: (data: ReceiptFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export interface ReceiptFormData {
  categoryId: number | null;
  categoryMajor: string | null;
  categoryMiddle: string | null;
  categoryMinor: string | null;
  total: number;
  spender: string;
  memo: string;
  paidAt: string;
  createdAt: string;
  hasPhysicalReceipt: number;
  isValidReceipt: number;
}

// AI 자동채우기 체크 상태
interface AutoFillChecks {
  category: boolean;
  amount: boolean;
  memo: boolean;
  paidAt: boolean;
}

// 카테고리 문자열 파싱 (예: "여름수련회 > 식료품 > 간식")
function parseCategoryName(categoryName: string | null | undefined): {
  major: string | null;
  middle: string | null;
  minor: string | null;
} {
  if (!categoryName) {
    return { major: null, middle: null, minor: null };
  }
  const parts = categoryName.split(" > ").map((p) => p.trim());
  return {
    major: parts[0] || null,
    middle: parts[1] || null,
    minor: parts[2] || null,
  };
}

export function ReceiptEditForm({
  receipt,
  onSave,
  onCancel,
  isLoading = false,
}: ReceiptEditFormProps) {
  // JSON 카테고리 데이터 훅
  const categories = useCategories();

  // 초기 카테고리 (새 필드 우선, 없으면 기존 category.name 파싱)
  const initialCategory = receipt.categoryMajor
    ? {
      major: receipt.categoryMajor,
      middle: receipt.categoryMiddle || null,
      minor: receipt.categoryMinor || null,
    }
    : parseCategoryName(receipt.category?.name);

  // 선택된 카테고리 상태
  const [selectedMajor, setSelectedMajor] = useState<string | null>(initialCategory.major);
  const [selectedMiddle, setSelectedMiddle] = useState<string | null>(initialCategory.middle);
  const [selectedMinor, setSelectedMinor] = useState<string | null>(initialCategory.minor);

  // 중분류, 소분류 옵션
  const [middleOptions, setMiddleOptions] = useState<string[]>([]);
  const [minorOptions, setMinorOptions] = useState<string[]>([]);

  // react-hook-form 설정
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ReceiptFormData>({
    defaultValues: {
      categoryId: receipt.categoryId || null,
      categoryMajor: initialCategory.major,
      categoryMiddle: initialCategory.middle,
      categoryMinor: initialCategory.minor,
      total: receipt.total,
      spender: receipt.spender || "",
      memo: receipt.memo || "",
      paidAt: receipt.paidAt,
      createdAt: receipt.createdAt,
      hasPhysicalReceipt: receipt.hasPhysicalReceipt ?? 1,
      isValidReceipt: receipt.isValidReceipt ?? 1,
    },
  });

  // AI 자동채우기 체크박스 상태
  const [autoFillChecks, setAutoFillChecks] = useState<AutoFillChecks>({
    category: true,
    amount: true,
    memo: true,
    paidAt: true,
  });

  // AI 모델 선택 상태
  const [aiProvider, setAiProvider] = useState<AIProvider>("gemini");

  // AI 자동채우기 Mutation
  const parseOcrMutation = useParseReceiptOcrMutation({
    onSuccess: (data) => {
      const filledFields: string[] = [];

      // 금액
      if (autoFillChecks.amount && data.amount !== null) {
        setValue("total", data.amount);
        filledFields.push(`금액: ${data.amount.toLocaleString()}원`);
      }

      // 용도
      if (autoFillChecks.memo && data.memo !== null) {
        setValue("memo", data.memo);
        filledFields.push(`용도: ${data.memo}`);
      }

      // 사용 시각
      if (autoFillChecks.paidAt && data.paidAt !== null) {
        setValue("paidAt", data.paidAt);
        filledFields.push(`사용시각: ${new Date(data.paidAt).toLocaleString("ko-KR")}`);
      }

      // 카테고리 (대분류 > 중분류 > 소분류)
      if (autoFillChecks.category && data.categoryMajor) {
        // 대분류 설정
        setSelectedMajor(data.categoryMajor);
        setValue("categoryMajor", data.categoryMajor);
        setMiddleOptions(categories.getMiddles(data.categoryMajor));

        // 중분류 설정
        if (data.categoryMiddle) {
          setSelectedMiddle(data.categoryMiddle);
          setValue("categoryMiddle", data.categoryMiddle);
          setMinorOptions(categories.getMinors(data.categoryMajor, data.categoryMiddle));

          // 소분류 설정
          if (data.categoryMinor) {
            setSelectedMinor(data.categoryMinor);
            setValue("categoryMinor", data.categoryMinor);
          }
        }

        const categoryStr = [data.categoryMajor, data.categoryMiddle, data.categoryMinor]
          .filter(Boolean)
          .join(" > ");
        filledFields.push(`카테고리: ${categoryStr}`);
      }

      if (filledFields.length > 0) {
        alert(`AI 자동채우기 완료!\n\n${filledFields.join("\n")}`);
      } else {
        alert("영수증에서 정보를 추출할 수 없습니다.");
      }
    },
    onError: (error) => {
      alert(`AI 자동채우기 실패: ${error.message}`);
    },
  });

  // 초기 중분류, 소분류 옵션 설정
  useEffect(() => {
    if (selectedMajor) {
      setMiddleOptions(categories.getMiddles(selectedMajor));
    }
    if (selectedMajor && selectedMiddle) {
      setMinorOptions(categories.getMinors(selectedMajor, selectedMiddle));
    }
  }, [categories, selectedMajor, selectedMiddle]);

  // 대분류 선택 핸들러
  const handleMajorChange = (value: string) => {
    const major = value || null;
    setSelectedMajor(major);
    setSelectedMiddle(null);
    setSelectedMinor(null);
    setMiddleOptions(major ? categories.getMiddles(major) : []);
    setMinorOptions([]);

    setValue("categoryMajor", major);
    setValue("categoryMiddle", null);
    setValue("categoryMinor", null);
  };

  // 중분류 선택 핸들러
  const handleMiddleChange = (value: string) => {
    const middle = value || null;
    setSelectedMiddle(middle);
    setSelectedMinor(null);
    setMinorOptions(selectedMajor && middle ? categories.getMinors(selectedMajor, middle) : []);

    setValue("categoryMiddle", middle);
    setValue("categoryMinor", null);
  };

  // 소분류 선택 핸들러
  const handleMinorChange = (value: string) => {
    const minor = value || null;
    setSelectedMinor(minor);
    setValue("categoryMinor", minor);
  };

  // AI 자동채우기 (Gemini 또는 Groq API 호출)
  const handleAutoFill = () => {
    parseOcrMutation.mutate({
      receiptId: receipt.id,
      provider: aiProvider,
      checkedFields: autoFillChecks,
    });
  };

  const onSubmit = async (data: ReceiptFormData) => {
    await onSave(data);
  };

  // datetime-local 형식으로 변환
  const formatDateTimeLocal = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 16);
    } catch {
      return "";
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* AI 자동채우기 버튼 */}
      <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg mb-4">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-accent"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span className="text-sm font-medium">AI 자동채우기</span>
        </div>
        <div className="flex items-center gap-2">
          {/* AI 모델 선택 */}
          <select
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value as AIProvider)}
            disabled={parseOcrMutation.isPending}
            className="px-2 py-1.5 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="gemini">Gemini 2.5</option>
            <option value="groq">Groq Llama 4</option>
          </select>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAutoFill}
            isLoading={parseOcrMutation.isPending}
            disabled={parseOcrMutation.isPending}
          >
            {parseOcrMutation.isPending ? "분석 중..." : "적용"}
          </Button>
        </div>
      </div>

      {/* 1. 분류 (대분류 > 중분류 > 소분류) */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={autoFillChecks.category}
            onChange={(e) =>
              setAutoFillChecks((prev) => ({ ...prev, category: e.target.checked }))
            }
            className="w-4 h-4 accent-accent"
          />
          <Label>분류</Label>
        </div>
        <div className="space-y-2">
          {/* 대분류 */}
          <Select
            options={[
              { value: "", label: "대분류 선택" },
              ...categories.majors.map((m) => ({ value: m, label: m })),
            ]}
            value={selectedMajor || ""}
            onChange={(e) => handleMajorChange(e.target.value)}
          />
          {/* 중분류 */}
          <Select
            options={[
              { value: "", label: "중분류 선택" },
              ...middleOptions.map((m) => ({ value: m, label: m })),
            ]}
            value={selectedMiddle || ""}
            onChange={(e) => handleMiddleChange(e.target.value)}
            disabled={!selectedMajor || middleOptions.length === 0}
          />
          {/* 소분류 */}
          <Select
            options={[
              { value: "", label: "소분류 선택" },
              ...minorOptions.map((m) => ({ value: m, label: m })),
            ]}
            value={selectedMinor || ""}
            onChange={(e) => handleMinorChange(e.target.value)}
            disabled={!selectedMiddle || minorOptions.length === 0}
          />
          {/* 현재 선택된 카테고리 미리보기 */}
          {selectedMajor && (
            <p className="text-sm text-muted mt-1">
              선택: {categories.getCategoryString(selectedMajor, selectedMiddle, selectedMinor)}
            </p>
          )}
        </div>
      </div>

      {/* 2. 금액 */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={autoFillChecks.amount}
            onChange={(e) =>
              setAutoFillChecks((prev) => ({ ...prev, amount: e.target.checked }))
            }
            className="w-4 h-4 accent-accent"
          />
          <Label>금액</Label>
        </div>
        <Input
          type="number"
          {...register("total", {
            required: "금액을 입력해주세요",
            valueAsNumber: true,
            min: { value: 0, message: "금액은 0 이상이어야 합니다" },
          })}
          placeholder="금액 입력"
          error={errors.total?.message}
        />
      </div>

      {/* 3. 지출자 */}
      <div>
        <Label>지출자</Label>
        <Input {...register("spender")} placeholder="지출자 이름" />
      </div>

      {/* 4. 용도 */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={autoFillChecks.memo}
            onChange={(e) =>
              setAutoFillChecks((prev) => ({ ...prev, memo: e.target.checked }))
            }
            className="w-4 h-4 accent-accent"
          />
          <Label>용도</Label>
        </div>
        <Textarea {...register("memo")} placeholder="용도 입력" rows={3} />
      </div>

      {/* 5. 사용 시각 */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={autoFillChecks.paidAt}
            onChange={(e) =>
              setAutoFillChecks((prev) => ({ ...prev, paidAt: e.target.checked }))
            }
            className="w-4 h-4 accent-accent"
          />
          <Label>사용 시각</Label>
        </div>
        <Controller
          name="paidAt"
          control={control}
          rules={{ required: "사용 시각을 입력해주세요" }}
          render={({ field }) => (
            <Input
              type="datetime-local"
              value={formatDateTimeLocal(field.value)}
              onChange={(e) => {
                const date = new Date(e.target.value);
                field.onChange(date.toISOString());
              }}
              error={errors.paidAt?.message}
            />
          )}
        />
      </div>

      {/* 6. 수령 시각 */}
      <div>
        <Label>수령 시각</Label>
        <Controller
          name="createdAt"
          control={control}
          rules={{ required: "수령 시각을 입력해주세요" }}
          render={({ field }) => (
            <Input
              type="datetime-local"
              value={formatDateTimeLocal(field.value)}
              onChange={(e) => {
                const date = new Date(e.target.value);
                field.onChange(date.toISOString());
              }}
              error={errors.createdAt?.message}
            />
          )}
        />
      </div>

      {/* 7. 영수증 실제 유무 */}
      <Controller
        name="hasPhysicalReceipt"
        control={control}
        render={({ field }) => (
          <Toggle
            label="영수증 실제 유무"
            checked={field.value === 1}
            onChange={(checked) => field.onChange(checked ? 1 : 0)}
            trueLabel="있음"
            falseLabel="없음"
          />
        )}
      />

      {/* 8. 유효한 영수증 유무 */}
      <Controller
        name="isValidReceipt"
        control={control}
        render={({ field }) => (
          <Toggle
            label="유효한 영수증 유무"
            checked={field.value === 1}
            onChange={(checked) => field.onChange(checked ? 1 : 0)}
            trueLabel="유효함"
            falseLabel="유효하지 않음"
          />
        )}
      />

      {/* 버튼 */}
      <div className="flex gap-2 pt-4 border-t border-border">
        <Button type="submit" className="flex-1" isLoading={isLoading}>
          저장
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={onCancel}
        >
          취소
        </Button>
      </div>
    </form>
  );
}
