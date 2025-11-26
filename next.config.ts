import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    // 로컬 업로드 이미지 허용
    unoptimized: false,
  },
  // TypeORM 네이티브 모듈 지원
  experimental: {
    serverComponentsExternalPackages: ["typeorm", "better-sqlite3"],
  },
};

export default nextConfig;
