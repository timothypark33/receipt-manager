"use client";

import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
  parentId: number | null;
}

interface CategoryWithChildren extends Category {
  children?: CategoryWithChildren[];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);

  // 카테고리 목록 조회
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const json = await res.json();
      if (json.data) {
        setCategories(json.data);
      }
    } catch (error) {
      console.error("카테고리 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // 계층 구조 생성
  const buildHierarchy = (
    items: Category[],
    parentId: number | null = null
  ): CategoryWithChildren[] => {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        ...item,
        children: buildHierarchy(items, item.id),
      }));
  };

  const hierarchy = buildHierarchy(categories);

  // 카테고리 접기/펼치기 토글
  const toggleExpand = (categoryId: number) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // 모두 펼치기/접기
  const expandAll = () => {
    const allIds = categories.map((c) => c.id);
    setExpandedCategories(new Set(allIds));
  };

  const collapseAll = () => {
    setExpandedCategories(new Set());
  };

  // 텍스트로 일괄 가져오기
  const handleImportText = async () => {
    if (!importText.trim()) {
      alert("가져올 내용을 입력해주세요");
      return;
    }

    setImporting(true);

    try {
      const lines = importText.split("\n").filter((line) => line.trim());

      const formData = new FormData();
      const blob = new Blob([lines.join("\n")], { type: "text/csv" });
      formData.append("file", blob, "categories.csv");

      const res = await fetch("/api/categories/import", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (res.ok) {
        alert(
          `가져오기 완료!\n생성: ${json.stats.created}개\n건너뜀: ${json.stats.skipped}개`
        );
        setImportText("");
        setShowImport(false);
        fetchCategories();
      } else {
        alert(json.error || "가져오기에 실패했습니다");
      }
    } catch (error) {
      console.error("가져오기 실패:", error);
      alert("가져오기 중 오류가 발생했습니다");
    } finally {
      setImporting(false);
    }
  };

  // 카테고리 생성
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          parentId: selectedParentId,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setNewCategoryName("");
        setSelectedParentId(null);
        fetchCategories();
      } else {
        alert(json.error || "카테고리 생성에 실패했습니다");
      }
    } catch (error) {
      console.error("카테고리 생성 실패:", error);
      alert("카테고리 생성 중 오류가 발생했습니다");
    }
  };

  // 카테고리 수정
  const handleUpdate = async () => {
    if (!editingCategory) return;

    try {
      const res = await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCategory),
      });

      const json = await res.json();
      if (res.ok) {
        setEditingCategory(null);
        fetchCategories();
      } else {
        alert(json.error || "카테고리 수정에 실패했습니다");
      }
    } catch (error) {
      console.error("카테고리 수정 실패:", error);
      alert("카테고리 수정 중 오류가 발생했습니다");
    }
  };

  // 카테고리 삭제
  const handleDelete = async (id: number) => {
    if (!confirm("이 카테고리를 삭제하시겠습니까?")) return;

    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE",
      });

      const json = await res.json();
      if (res.ok) {
        fetchCategories();
      } else {
        alert(json.error || "카테고리 삭제에 실패했습니다");
      }
    } catch (error) {
      console.error("카테고리 삭제 실패:", error);
      alert("카테고리 삭제 중 오류가 발생했습니다");
    }
  };

  // 카테고리 트리 렌더링
  const renderCategoryTree = (
    items: CategoryWithChildren[],
    level: number = 0
  ): React.ReactNode => {
    return items.map((item) => {
      const hasChildren = item.children && item.children.length > 0;
      const isExpanded = expandedCategories.has(item.id);

      return (
        <div key={item.id}>
          <div
            className={`flex items-center gap-2 px-4 py-3 border-b border-border hover:bg-card-hover`}
            style={{ paddingLeft: `${16 + level * 24}px` }}
          >
            {editingCategory?.id === item.id ? (
              // 수정 모드
              <>
                <div className="w-5" />
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, name: e.target.value })
                  }
                  className="flex-1"
                />
                <button
                  onClick={handleUpdate}
                  className="btn btn-primary text-sm"
                >
                  저장
                </button>
                <button
                  onClick={() => setEditingCategory(null)}
                  className="btn btn-secondary text-sm"
                >
                  취소
                </button>
              </>
            ) : (
              // 보기 모드
              <>
                {/* 접기/펼치기 버튼 */}
                {hasChildren ? (
                  <button
                    onClick={() => toggleExpand(item.id)}
                    className="text-muted hover:text-foreground w-5 h-5 flex items-center justify-center"
                    title={isExpanded ? "접기" : "펼치기"}
                  >
                    <svg
                      className={`w-4 h-4 transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                ) : (
                  <div className="w-5" />
                )}

                <span className="flex-1 flex items-center gap-2">
                  <span>{item.name}</span>
                  {hasChildren && (
                    <span className="text-xs text-muted">
                      ({item.children!.length}개 하위)
                    </span>
                  )}
                </span>

                <button
                  onClick={() => setEditingCategory(item)}
                  className="text-muted hover:text-foreground"
                  title="수정"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-muted hover:text-danger"
                  title="삭제"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </>
            )}
          </div>
          {/* 하위 카테고리 (펼쳐진 경우에만) */}
          {hasChildren && isExpanded && renderCategoryTree(item.children!, level + 1)}
        </div>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 헤더 */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">카테고리 관리</h1>
          <p className="text-muted text-sm mt-1">
            거래 내역에 사용할 카테고리를 관리합니다
          </p>
        </div>
        <button
          onClick={() => setShowImport(!showImport)}
          className="btn btn-secondary"
        >
          {showImport ? "가져오기 닫기" : "일괄 가져오기"}
        </button>
      </div>

      {/* 일괄 가져오기 패널 */}
      {showImport && (
        <div className="bg-card border border-border rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-2">일괄 가져오기</h3>
          <div className="text-sm text-muted mb-3">
            <p>각 줄에 대분류,중분류,소분류 형식으로 입력하세요</p>
            <p className="text-xs mt-1">예: 간식비,주일간식, (마지막 쉼표 뒤는 비워두면 됩니다)</p>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="간식비,주일간식,&#10;여름수련회,간식,&#10;여름수련회,식료품,간식&#10;운영비,교사모임,교사교육"
            className="w-full h-48 p-3 border border-border rounded-lg font-mono text-sm"
            disabled={importing}
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleImportText}
              disabled={importing || !importText.trim()}
              className="btn btn-primary"
            >
              {importing ? "가져오는 중..." : "가져오기"}
            </button>
            <button
              onClick={() => {
                setImportText("");
                setShowImport(false);
              }}
              disabled={importing}
              className="btn btn-secondary"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {/* 카테고리 생성 폼 */}
      <form
        onSubmit={handleCreate}
        className="bg-card border border-border rounded-lg p-4 mb-6"
      >
        <h2 className="font-semibold mb-4">새 카테고리 추가</h2>
        <div className="flex gap-3">
          <select
            value={selectedParentId ?? ""}
            onChange={(e) =>
              setSelectedParentId(e.target.value ? parseInt(e.target.value) : null)
            }
            className="w-48"
          >
            <option value="">최상위 카테고리</option>
            {categories
              .filter((c) => c.parentId === null)
              .map((category) => (
                <optgroup key={category.id} label={category.name}>
                  <option value={category.id}>{category.name}</option>
                  {categories
                    .filter((c) => c.parentId === category.id)
                    .map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        └─ {sub.name}
                      </option>
                    ))}
                </optgroup>
              ))}
          </select>
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="카테고리 이름"
            className="flex-1"
          />
          <button type="submit" className="btn btn-primary">
            추가
          </button>
        </div>
      </form>

      {/* 카테고리 목록 */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">카테고리 목록 ({categories.length})</h2>
          <div className="flex gap-2">
            <button
              onClick={expandAll}
              className="text-sm text-muted hover:text-foreground"
            >
              모두 펼치기
            </button>
            <span className="text-muted">|</span>
            <button
              onClick={collapseAll}
              className="text-sm text-muted hover:text-foreground"
            >
              모두 접기
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted">로딩 중...</div>
        ) : categories.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <p>카테고리가 없습니다</p>
            <p className="text-sm mt-1">위에서 새 카테고리를 추가하세요</p>
          </div>
        ) : (
          <div>{renderCategoryTree(hierarchy)}</div>
        )}
      </div>
    </div>
  );
}
