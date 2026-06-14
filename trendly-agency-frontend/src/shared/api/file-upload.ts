import { tokenStore } from "@/shared/api/token-store";
import { ApiError } from "@/shared/types/api";
import { API_BASE_URL } from "@/shared/api/client";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "svg",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "txt",
  "csv",
  "zip",
  "mp4",
  "mov",
  "avi",
]);

// Field names mirror FileUploadedDto on the BE: { id, url, originalName,
// mimeType, sizeBytes }. Old code that read fileName/contentType/size got
// undefined and silently lost data - keep these names lined up with the wire.
export interface UploadResult {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

function validateFile(file: File): void {
  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError(
      `File "${file.name}" exceeds the maximum size of ${MAX_FILE_SIZE / 1024 / 1024} MB.`,
      400
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new ApiError(
      `File type ".${ext}" is not allowed. Allowed types: ${[...ALLOWED_EXTENSIONS].join(", ")}.`,
      400
    );
  }
}

export async function uploadFile(file: File): Promise<UploadResult> {
  validateFile(file);

  const formData = new FormData();
  formData.append("file", file);

  const token = tokenStore.getAccessToken();
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/files`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    let message = `Upload failed: ${response.status}`;
    try {
      const body = await response.json();
      if (body && typeof body === "object" && "message" in body) {
        message = (body as { message: string }).message;
      }
    } catch {
      // ignore
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as UploadResult;
}

/**
 * Uploads multiple files. Uses Promise.allSettled so partial failures don't lose successful uploads.
 * Returns successfully-uploaded results; throws if all uploads fail.
 */
export async function uploadFiles(files: File[]): Promise<UploadResult[]> {
  const results = await Promise.allSettled(files.map(uploadFile));
  const errors: string[] = [];
  const ok: UploadResult[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") ok.push(result.value);
    else
      errors.push(result.reason instanceof Error ? result.reason.message : String(result.reason));
  }

  if (errors.length > 0 && ok.length === 0) {
    throw new ApiError(`All uploads failed: ${errors.join("; ")}`, 400);
  }
  return ok;
}

/**
 * Builds the canonical GET /api/v1/files/{id} URL from an ID.
 * Use this everywhere instead of persisting absolute URLs - the BE endpoint is the source of truth.
 */
export function fileUrl(id: string | null | undefined): string | null {
  if (!id) return null;
  return `${API_BASE_URL}/api/v1/files/${id}`;
}

/**
 * Authenticated file download. Triggers a "Save as…" dialog with the original or suggested name.
 * Use for non-image attachments (PDFs, docs, archives, video) where embedding via <img> isn't useful.
 */
export async function downloadFile(id: string, suggestedName?: string): Promise<void> {
  const token = tokenStore.getAccessToken();
  const headers: HeadersInit = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/api/v1/files/${id}`, { headers });
  if (!response.ok) {
    throw new ApiError(`Download failed: ${response.status}`, response.status);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download =
      suggestedName ?? extractFilename(response.headers.get("content-disposition")) ?? id;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

function extractFilename(contentDisposition: string | null): string | null {
  if (!contentDisposition) return null;
  const match = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(contentDisposition);
  const raw = match?.[1] ?? match?.[2];
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
