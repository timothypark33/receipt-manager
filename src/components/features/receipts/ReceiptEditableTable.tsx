"use client";

import {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ClipboardEvent,
  type MouseEvent,
} from "react";
import Image from "next/image";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  type ColumnDef,
  type CellContext,
} from "@tanstack/react-table";
import { useFormat } from "@/src/hooks/utils/useFormat";
import type { Receipt } from "@/src/hooks/api/useReceipts";

interface ReceiptEditableTableProps {
  receipts: Receipt[];
  isEditMode: boolean;
  onReceiptClick: (receipt: Receipt) => void;
  onCellUpdate: (
    receiptId: number,
    field: string,
    value: string | number | boolean
  ) => void;
  onBulkUpdate: (
    updates: Array<{ receiptId: number; field: string; value: string | number | boolean }>
  ) => void;
}

// 선택된 셀 정보
interface SelectedCell {
  rowId: number;
  columnId: string;
}

// 셀 좌표 (드래그 선택용)
interface CellCoord {
  rowIndex: number;
  colIndex: number;
  rowId: number;
  columnId: string;
}

const columnHelper = createColumnHelper<Receipt>();

// 편집 가능한 컬럼 목록 (API에서 지원하는 필드만)
const EDITABLE_COLUMNS = [
  "total",
  // "vendor",    // API 미지원 - 상세 모달에서 수정
  // "category",  // API 미지원 - 상세 모달에서 수정
  "spender",
  "memo",
  "status",
  "hasPhysicalReceipt",
  "isValidReceipt",
];

// 편집 가능한 텍스트 셀
function EditableTextCell({
  value,
  isSelected,
  isEditMode,
  onUpdate,
  type = "text",
}: {
  value: string | number | null;
  isSelected: boolean;
  isEditMode: boolean;
  onUpdate: (value: string | number) => void;
  type?: "text" | "number";
}) {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState(String(value ?? ""));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  useEffect(() => {
    setTempValue(String(value ?? ""));
  }, [value]);

  if (!isEditMode) {
    return <span>{type === "number" ? Number(value || 0).toLocaleString() : value || "-"}</span>;
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type={type}
        value={tempValue}
        onChange={(e) => setTempValue(e.target.value)}
        onBlur={() => {
          setEditing(false);
          const newValue = type === "number" ? Number(tempValue) : tempValue;
          if (newValue !== value) {
            onUpdate(newValue);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            setEditing(false);
            const newValue = type === "number" ? Number(tempValue) : tempValue;
            if (newValue !== value) {
              onUpdate(newValue);
            }
          }
          if (e.key === "Escape") {
            setEditing(false);
            setTempValue(String(value ?? ""));
          }
        }}
        className="w-full px-2 py-1 bg-background border border-accent rounded text-sm focus:outline-none focus:ring-1 focus:ring-accent"
      />
    );
  }

  return (
    <div
      onMouseDown={(e) => {
        // 더블클릭 시 드래그 선택 방지
        if (e.detail >= 2) {
          e.stopPropagation();
        }
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      className={`px-2 py-1 rounded min-h-[28px] select-none ${isSelected ? "bg-accent/20 ring-1 ring-accent" : "hover:bg-card-hover"
        }`}
    >
      {type === "number" ? Number(value || 0).toLocaleString() : value || "-"}
    </div>
  );
}

// Select 셀 (상태)
function SelectCell({
  value,
  isSelected,
  isEditMode,
  onUpdate,
}: {
  value: string;
  isSelected: boolean;
  isEditMode: boolean;
  onUpdate: (value: string) => void;
}) {
  if (!isEditMode) {
    return (
      <span
        className={`px-2 py-1 text-xs rounded ${value === "parsed"
          ? "bg-green-500/20 text-green-400"
          : "bg-yellow-500/20 text-yellow-400"
          }`}
      >
        {value === "parsed" ? "완료" : "검토"}
      </span>
    );
  }

  return (
    <div className={`${isSelected ? "ring-1 ring-accent rounded" : ""}`}>
      <select
        value={value}
        onChange={(e) => onUpdate(e.target.value)}
        className="w-full px-2 py-1 bg-background border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
      >
        <option value="pending">검토</option>
        <option value="parsed">완료</option>
      </select>
    </div>
  );
}

// Checkbox 셀 (실물, 유효)
function CheckboxCell({
  value,
  isSelected,
  isEditMode,
  onUpdate,
}: {
  value: number;
  isSelected: boolean;
  isEditMode: boolean;
  onUpdate: (value: number) => void;
}) {
  const checked = value === 1;

  if (!isEditMode) {
    return <span>{checked ? "✓" : "-"}</span>;
  }

  return (
    <div
      className={`flex items-center justify-center ${isSelected ? "ring-1 ring-accent rounded" : ""
        }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onUpdate(e.target.checked ? 1 : 0)}
        className="w-4 h-4 accent-accent cursor-pointer"
      />
    </div>
  );
}

export function ReceiptEditableTable({
  receipts,
  isEditMode,
  onReceiptClick,
  onCellUpdate,
  onBulkUpdate,
}: ReceiptEditableTableProps) {
  const { formatDate } = useFormat();
  const [selectedCells, setSelectedCells] = useState<SelectedCell[]>([]);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // 드래그 선택 상태
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<CellCoord | null>(null);
  const [dragEnd, setDragEnd] = useState<CellCoord | null>(null);

  // 셀 좌표 맵 생성 (rowId, columnId -> rowIndex, colIndex)
  const cellCoordMap = useMemo(() => {
    const map = new Map<string, CellCoord>();
    receipts.forEach((receipt, rowIndex) => {
      EDITABLE_COLUMNS.forEach((columnId, colIndex) => {
        const key = `${receipt.id}-${columnId}`;
        map.set(key, { rowIndex, colIndex, rowId: receipt.id, columnId });
      });
    });
    return map;
  }, [receipts]);

  // 범위 내 셀 계산
  const getCellsInRange = useCallback(
    (start: CellCoord, end: CellCoord): SelectedCell[] => {
      const minRow = Math.min(start.rowIndex, end.rowIndex);
      const maxRow = Math.max(start.rowIndex, end.rowIndex);
      const minCol = Math.min(start.colIndex, end.colIndex);
      const maxCol = Math.max(start.colIndex, end.colIndex);

      const cells: SelectedCell[] = [];
      receipts.forEach((receipt, rowIndex) => {
        if (rowIndex >= minRow && rowIndex <= maxRow) {
          EDITABLE_COLUMNS.forEach((columnId, colIndex) => {
            if (colIndex >= minCol && colIndex <= maxCol) {
              cells.push({ rowId: receipt.id, columnId });
            }
          });
        }
      });
      return cells;
    },
    [receipts]
  );

  // 드래그 시작
  const handleMouseDown = useCallback(
    (e: MouseEvent, rowId: number, columnId: string) => {
      if (!isEditMode) return;

      const key = `${rowId}-${columnId}`;
      const coord = cellCoordMap.get(key);
      if (!coord) return;

      // Ctrl/Cmd + 클릭: 다중 선택 토글
      if (e.ctrlKey || e.metaKey) {
        setSelectedCells((prev) => {
          const exists = prev.some(
            (c) => c.rowId === rowId && c.columnId === columnId
          );
          if (exists) {
            return prev.filter(
              (c) => !(c.rowId === rowId && c.columnId === columnId)
            );
          }
          return [...prev, { rowId, columnId }];
        });
        return;
      }

      // Shift + 클릭: 범위 선택 (마지막 선택부터 현재까지)
      if (e.shiftKey && selectedCells.length > 0) {
        const lastCell = selectedCells[selectedCells.length - 1];
        const lastKey = `${lastCell.rowId}-${lastCell.columnId}`;
        const lastCoord = cellCoordMap.get(lastKey);
        if (lastCoord) {
          const rangeCells = getCellsInRange(lastCoord, coord);
          setSelectedCells(rangeCells);
        }
        return;
      }

      // 일반 클릭: 드래그 시작
      setIsDragging(true);
      setDragStart(coord);
      setDragEnd(coord);
      setSelectedCells([{ rowId, columnId }]);
    },
    [isEditMode, cellCoordMap, selectedCells, getCellsInRange]
  );

  // 드래그 중
  const handleMouseEnter = useCallback(
    (rowId: number, columnId: string) => {
      if (!isDragging || !dragStart) return;

      const key = `${rowId}-${columnId}`;
      const coord = cellCoordMap.get(key);
      if (!coord) return;

      setDragEnd(coord);
      const rangeCells = getCellsInRange(dragStart, coord);
      setSelectedCells(rangeCells);
    },
    [isDragging, dragStart, cellCoordMap, getCellsInRange]
  );

  // 드래그 종료
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 전역 mouseup 이벤트 리스너
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => document.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  // 셀이 선택되었는지 확인
  const isCellSelected = useCallback(
    (rowId: number, columnId: string) => {
      return selectedCells.some(
        (c) => c.rowId === rowId && c.columnId === columnId
      );
    },
    [selectedCells]
  );

  // 복사 핸들러
  const handleCopy = useCallback(
    (e: ClipboardEvent) => {
      if (!isEditMode || selectedCells.length === 0) return;

      const firstCell = selectedCells[0];
      const receipt = receipts.find((r) => r.id === firstCell.rowId);
      if (!receipt) return;

      const value = getFieldValue(receipt, firstCell.columnId);
      setCopiedValue(String(value));
      e.clipboardData?.setData("text/plain", String(value));
      e.preventDefault();
    },
    [isEditMode, selectedCells, receipts]
  );

  // 붙여넣기 핸들러
  const handlePaste = useCallback(
    (e: ClipboardEvent) => {
      if (!isEditMode || selectedCells.length === 0) return;

      const pastedValue = e.clipboardData?.getData("text/plain") || copiedValue;
      if (!pastedValue) return;

      e.preventDefault();

      const updates = selectedCells.map((cell) => ({
        receiptId: cell.rowId,
        field: cell.columnId,
        value: convertValue(cell.columnId, pastedValue),
      }));

      onBulkUpdate(updates);
    },
    [isEditMode, selectedCells, copiedValue, onBulkUpdate]
  );

  // 필드 값 가져오기
  const getFieldValue = (receipt: Receipt, field: string): string | number => {
    switch (field) {
      case "total":
        return receipt.total;
      case "vendor":
        return receipt.vendor?.name || "";
      case "category":
        return receipt.category?.name || "";
      case "spender":
        return receipt.spender || "";
      case "memo":
        return receipt.memo || "";
      case "status":
        return receipt.status;
      case "hasPhysicalReceipt":
        return receipt.hasPhysicalReceipt;
      case "isValidReceipt":
        return receipt.isValidReceipt;
      default:
        return "";
    }
  };

  // 값 변환
  const convertValue = (field: string, value: string): string | number | boolean => {
    switch (field) {
      case "total":
        return Number(value.replace(/,/g, "")) || 0;
      case "hasPhysicalReceipt":
      case "isValidReceipt":
        return value === "1" || value === "true" || value === "✓" ? 1 : 0;
      default:
        return value;
    }
  };

  // 키보드 이벤트 핸들러
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isEditMode) return;

      // Escape: 선택 해제
      if (e.key === "Escape") {
        setSelectedCells([]);
      }

      // Ctrl/Cmd + A: 전체 선택
      if ((e.ctrlKey || e.metaKey) && e.key === "a") {
        e.preventDefault();
        const allCells: SelectedCell[] = [];
        receipts.forEach((receipt) => {
          EDITABLE_COLUMNS.forEach((col) => {
            allCells.push({ rowId: receipt.id, columnId: col });
          });
        });
        setSelectedCells(allCells);
      }
    },
    [isEditMode, receipts]
  );

  // 수정 모드 해제 시 선택 초기화
  useEffect(() => {
    if (!isEditMode) {
      setSelectedCells([]);
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
    }
  }, [isEditMode]);

  const columns = useMemo<ColumnDef<Receipt, any>[]>(
    () => [
      columnHelper.accessor("thumbnailPath", {
        header: "이미지",
        cell: (info) => {
          const path = info.getValue() as string | null;
          return (
            <div className="w-12 h-12 relative rounded overflow-hidden bg-muted">
              {path ? (
                <Image src={path} alt="영수증" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-muted">
                  없음
                </div>
              )}
            </div>
          );
        },
        size: 80,
      }),
      columnHelper.accessor("paidAt", {
        header: "결제일",
        cell: (info) => formatDate(info.getValue()),
        size: 100,
      }),
      columnHelper.accessor("total", {
        header: "금액",
        cell: (info: CellContext<Receipt, number>) => (
          <EditableTextCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "total")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "total", v)}
            type="number"
          />
        ),
        size: 120,
      }),
      columnHelper.accessor("vendor", {
        header: "가맹점",
        cell: (info) => {
          const vendor = info.getValue();
          return (
            <span className={isEditMode ? "text-muted" : ""}>
              {vendor?.name || "-"}
            </span>
          );
        },
        size: 130,
      }),
      columnHelper.accessor("category", {
        header: "카테고리",
        cell: (info) => {
          const category = info.getValue();
          return (
            <span className={isEditMode ? "text-muted" : ""}>
              {category?.name || "-"}
            </span>
          );
        },
        size: 110,
      }),
      columnHelper.accessor("spender", {
        header: "지출자",
        cell: (info) => (
          <EditableTextCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "spender")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "spender", v)}
          />
        ),
        size: 90,
      }),
      columnHelper.accessor("memo", {
        header: "용도",
        cell: (info) => (
          <EditableTextCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "memo")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "memo", v)}
          />
        ),
        size: 140,
      }),
      columnHelper.accessor("tags", {
        header: "태그",
        cell: (info) => {
          const tags = info.getValue();
          if (!tags || tags.length === 0) return <span className="text-muted">-</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 2).map((tag: any) => (
                <span
                  key={tag.id}
                  className="px-1.5 py-0.5 text-xs rounded"
                  style={{ backgroundColor: tag.color || "#3b82f6", color: "white" }}
                >
                  {tag.name}
                </span>
              ))}
              {tags.length > 2 && (
                <span className="text-xs text-muted">+{tags.length - 2}</span>
              )}
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor("status", {
        header: "상태",
        cell: (info) => (
          <SelectCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "status")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "status", v)}
          />
        ),
        size: 80,
      }),
      columnHelper.accessor("hasPhysicalReceipt", {
        header: "실물",
        cell: (info) => (
          <CheckboxCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "hasPhysicalReceipt")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "hasPhysicalReceipt", v)}
          />
        ),
        size: 60,
      }),
      columnHelper.accessor("isValidReceipt", {
        header: "유효",
        cell: (info) => (
          <CheckboxCell
            value={info.getValue()}
            isSelected={isCellSelected(info.row.original.id, "isValidReceipt")}
            isEditMode={isEditMode}
            onUpdate={(v) => onCellUpdate(info.row.original.id, "isValidReceipt", v)}
          />
        ),
        size: 60,
      }),
    ],
    [formatDate, isEditMode, isCellSelected, onCellUpdate]
  );

  const table = useReactTable({
    data: receipts,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div
      ref={tableRef}
      className={`bg-card border border-border rounded-xl overflow-hidden ${isDragging ? "select-none" : ""
        }`}
      tabIndex={0}
      onKeyDown={handleKeyDown as unknown as React.KeyboardEventHandler<HTMLDivElement>}
      onCopy={handleCopy as unknown as React.ClipboardEventHandler<HTMLDivElement>}
      onPaste={handlePaste as unknown as React.ClipboardEventHandler<HTMLDivElement>}
      onMouseUp={handleMouseUp}
    >
      {/* 선택된 셀 개수 표시 */}
      {isEditMode && selectedCells.length > 0 && (
        <div className="px-4 py-2 bg-accent/10 border-b border-border text-sm">
          <span className="text-accent font-medium">
            {selectedCells.length}개 셀 선택됨
          </span>
          <span className="text-muted ml-2">
            (드래그로 범위선택 | {typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent) ? "⌘" : "Ctrl"}+C/V 복사/붙여넣기 | {typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent) ? "⌘" : "Ctrl"}+A 전체선택)
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-card-hover border-b border-border">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-sm font-semibold text-muted"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={(e) => {
                  if (!isEditMode) {
                    onReceiptClick(row.original);
                  }
                }}
                className={`border-b border-border last:border-0 transition-colors ${isEditMode
                  ? "hover:bg-card-hover/50"
                  : "hover:bg-card-hover cursor-pointer"
                  }`}
              >
                {row.getVisibleCells().map((cell) => {
                  const columnId = cell.column.id;
                  const isEditable = EDITABLE_COLUMNS.includes(columnId);

                  return (
                    <td
                      key={cell.id}
                      className={`px-4 py-2 text-sm ${isEditMode && isEditable ? "cursor-cell" : ""
                        }`}
                      onMouseDown={(e) => {
                        if (isEditMode && isEditable) {
                          e.stopPropagation();
                          handleMouseDown(e, row.original.id, columnId);
                        }
                      }}
                      onMouseEnter={() => {
                        if (isEditMode && isEditable) {
                          handleMouseEnter(row.original.id, columnId);
                        }
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {receipts.length === 0 && (
        <div className="py-12 text-center text-muted">
          영수증이 없습니다. 영수증을 업로드해주세요.
        </div>
      )}
    </div>
  );
}
