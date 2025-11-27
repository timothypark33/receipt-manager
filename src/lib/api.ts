/**
 * API 요청을 위한 base URL을 반환합니다.
 * - 서버: 절대 URL 사용 (환경변수 또는 localhost)
 * - 클라이언트: 상대 URL 사용 (빈 문자열)
 */
export function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    // 클라이언트: 상대 경로 사용
    return "";
  }

  // 서버: 절대 URL 필요
  // Vercel 배포 환경
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // 커스텀 환경변수
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  // 개발 환경 기본값
  return `http://localhost:${process.env.PORT || 3000}`;
}

/**
 * API fetch wrapper
 * 자동으로 base URL을 처리합니다.
 */
export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "요청 실패" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  return res.json();
}

