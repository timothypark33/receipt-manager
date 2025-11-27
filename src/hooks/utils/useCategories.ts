"use client";

import { useMemo } from "react";
import categoriesData from "@/src/data/categories.json";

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
}

export function useCategories(): CategoryHierarchy {
  const categories = categoriesData.categories as CategoryItem[];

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
    };
  }, [categories]);
}

