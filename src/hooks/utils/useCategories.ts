"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

export interface CategoryItem {
  major: string | null;
  middle: string | null;
  minor: string | null;
}

export interface CategoryHierarchy {
  majors: string[];
  getMiddles: (major: string | null) => string[];
  getMinors: (major: string | null, middle: string | null) => string[];
  findCategory: (major: string | null, middle: string | null, minor: string | null) => CategoryItem | null;
  getCategoryString: (major: string | null, middle: string | null, minor: string | null) => string;
  isLoading: boolean;
}

interface DbCategory {
  id: number;
  name: string;
  parentId: number | null;
}

export function useCategories(): CategoryHierarchy {
  // DB에서 카테고리 조회
  const { data: dbCategories = [], isLoading } = useQuery<DbCategory[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      const json = await res.json();
      return json.data || [];
    },
  });

  // DB 카테고리를 기존 형식(major, middle, minor)으로 변환
  const categories = useMemo(() => {
    const result: CategoryItem[] = [];

    // 1단계: 최상위 카테고리들 찾기
    const topLevel = dbCategories.filter((c) => c.parentId === null);

    for (const major of topLevel) {
      // 대분류만 있는 경우
      result.push({ major: major.name, middle: null, minor: null });

      // 2단계: 중분류 찾기
      const middles = dbCategories.filter((c) => c.parentId === major.id);

      for (const middle of middles) {
        // 중분류만 있는 경우
        result.push({ major: major.name, middle: middle.name, minor: null });

        // 3단계: 소분류 찾기
        const minors = dbCategories.filter((c) => c.parentId === middle.id);

        for (const minor of minors) {
          result.push({
            major: major.name,
            middle: middle.name,
            minor: minor.name,
          });
        }
      }
    }

    return result;
  }, [dbCategories]);

  return useMemo(() => {
    // 대분류 목록 (중복 제거, null 제외)
    const majors = [...new Set(
      categories
        .map((c) => c.major)
        .filter((m): m is string => m !== null && m !== "0")
    )].sort();

    // 특정 대분류의 중분류 목록
    const getMiddles = (major: string | null): string[] => {
      const middles = categories
        .filter((c) => c.major === major)
        .map((c) => c.middle)
        .filter((m): m is string => m !== null);
      return [...new Set(middles)].sort();
    };

    // 특정 대분류+중분류의 소분류 목록
    const getMinors = (major: string | null, middle: string | null): string[] => {
      const minors = categories
        .filter((c) => c.major === major && c.middle === middle)
        .map((c) => c.minor)
        .filter((m): m is string => m !== null);
      return [...new Set(minors)].sort();
    };

    // 카테고리 찾기
    const findCategory = (
      major: string | null,
      middle: string | null,
      minor: string | null
    ): CategoryItem | null => {
      return categories.find(
        (c) => c.major === major && c.middle === middle && c.minor === minor
      ) || null;
    };

    // 카테고리 문자열 생성
    const getCategoryString = (
      major: string | null,
      middle: string | null,
      minor: string | null
    ): string => {
      const parts = [major, middle, minor].filter((p) => p !== null && p !== "");
      return parts.join(" > ") || "-";
    };

    return {
      majors,
      getMiddles,
      getMinors,
      findCategory,
      getCategoryString,
      isLoading,
    };
  }, [categories, isLoading]);
}

