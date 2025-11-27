"use client";

import { useState, useEffect } from "react";

interface Tag {
  id: number;
  name: string;
  color: string;
}

const PRESET_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#eab308", // yellow
  "#84cc16", // lime
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#a855f7", // purple
  "#d946ef", // fuchsia
  "#ec4899", // pink
  "#64748b", // slate
];

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#3b82f6");
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  // 태그 목록 조회
  const fetchTags = async () => {
    try {
      const res = await fetch("/api/tags");
      const json = await res.json();
      if (json.data) {
        setTags(json.data);
      }
    } catch (error) {
      console.error("태그 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  // 태그 생성
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTagName.trim(), color: newTagColor }),
      });

      const json = await res.json();
      if (json.success) {
        setNewTagName("");
        fetchTags();
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error("태그 생성 실패:", error);
    }
  };

  // 태그 수정
  const handleUpdate = async () => {
    if (!editingTag) return;

    try {
      const res = await fetch("/api/tags", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingTag),
      });

      const json = await res.json();
      if (json.success) {
        setEditingTag(null);
        fetchTags();
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error("태그 수정 실패:", error);
    }
  };

  // 태그 삭제
  const handleDelete = async (id: number) => {
    if (!confirm("이 태그를 삭제하시겠습니까?")) return;

    try {
      const res = await fetch(`/api/tags?id=${id}`, {
        method: "DELETE",
      });

      const json = await res.json();
      if (json.success) {
        fetchTags();
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error("태그 삭제 실패:", error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* 헤더 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">태그 관리</h1>
        <p className="text-muted text-sm mt-1">
          영수증에 사용할 태그를 관리합니다
        </p>
      </div>

      {/* 태그 생성 폼 */}
      <form
        onSubmit={handleCreate}
        className="bg-card border border-border rounded-lg p-4 mb-6"
      >
        <h2 className="font-semibold mb-4">새 태그 추가</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="태그 이름"
            className="flex-1"
          />
          <div className="relative">
            <input
              type="color"
              value={newTagColor}
              onChange={(e) => setNewTagColor(e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border-0 p-0"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            추가
          </button>
        </div>

        {/* 프리셋 색상 */}
        <div className="flex flex-wrap gap-2 mt-3">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setNewTagColor(color)}
              className={`w-6 h-6 rounded-full transition-transform ${
                newTagColor === color ? "ring-2 ring-white scale-110" : ""
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </form>

      {/* 태그 목록 */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="font-semibold">태그 목록 ({tags.length})</h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted">로딩 중...</div>
        ) : tags.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <p>태그가 없습니다</p>
            <p className="text-sm mt-1">위에서 새 태그를 추가하세요</p>
          </div>
        ) : (
          <ul>
            {tags.map((tag) => (
              <li
                key={tag.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 hover:bg-card-hover"
              >
                {editingTag?.id === tag.id ? (
                  // 수정 모드
                  <>
                    <input
                      type="color"
                      value={editingTag.color}
                      onChange={(e) =>
                        setEditingTag({ ...editingTag, color: e.target.value })
                      }
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <input
                      type="text"
                      value={editingTag.name}
                      onChange={(e) =>
                        setEditingTag({ ...editingTag, name: e.target.value })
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
                      onClick={() => setEditingTag(null)}
                      className="btn btn-secondary text-sm"
                    >
                      취소
                    </button>
                  </>
                ) : (
                  // 보기 모드
                  <>
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="flex-1">{tag.name}</span>
                    <button
                      onClick={() => setEditingTag(tag)}
                      className="text-muted hover:text-foreground"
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
                      onClick={() => handleDelete(tag.id)}
                      className="text-muted hover:text-danger"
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}



