// 업로드 응답 타입
export interface UploadReceiptsResponse {
  success: boolean;
  message: string;
  count: number;
}

// 영수증 업로드 API
export const uploadReceipts = async (
  files: FileList | File[]
): Promise<UploadReceiptsResponse> => {
  const formData = new FormData();
  
  Array.from(files).forEach((file) => {
    formData.append("files", file);
  });

  const res = await fetch("/api/receipts/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "영수증 업로드 실패");
  }

  const json = await res.json();

  if (!json.success) {
    throw new Error(json.error || "영수증 업로드 실패");
  }

  return json;
};



