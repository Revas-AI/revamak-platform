// LoRA Adapter API functions

import { api } from "./client";
import type {
  LoraAdapter,
  CreateLoraAdapterRequest,
  UpdateLoraAdapterRequest,
  LoraUploadUrlResponse,
  UploadLoraWeightsRequest,
  AdapterCompatibility,
} from "./types";

// =====================
// LoRA Adapters CRUD
// =====================

export async function listLoraAdapters(
  workspaceId: string
): Promise<LoraAdapter[]> {
  return api.get<LoraAdapter[]>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters`
  );
}

export async function createLoraAdapter(
  workspaceId: string,
  data: CreateLoraAdapterRequest
): Promise<LoraAdapter> {
  return api.post<LoraAdapter>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters`,
    data
  );
}

export async function getLoraAdapter(
  workspaceId: string,
  adapterId: string
): Promise<LoraAdapter> {
  return api.get<LoraAdapter>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/${adapterId}`
  );
}

export async function updateLoraAdapter(
  workspaceId: string,
  adapterId: string,
  data: UpdateLoraAdapterRequest
): Promise<LoraAdapter> {
  return api.put<LoraAdapter>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/${adapterId}`,
    data
  );
}

export async function deleteLoraAdapter(
  workspaceId: string,
  adapterId: string
): Promise<void> {
  return api.delete<void>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/${adapterId}`
  );
}

// =====================
// LoRA Upload & Validation
// =====================

export async function getLoraUploadUrl(
  workspaceId: string,
  filename: string
): Promise<LoraUploadUrlResponse> {
  return api.get<LoraUploadUrlResponse>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/upload-url`,
    { filename }
  );
}

export async function uploadLoraWeights(
  workspaceId: string,
  adapterId: string,
  data: UploadLoraWeightsRequest
): Promise<LoraAdapter> {
  return api.post<LoraAdapter>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/${adapterId}/upload-weights`,
    data
  );
}

export async function validateLoraAdapter(
  workspaceId: string,
  adapterId: string
): Promise<LoraAdapter> {
  return api.post<LoraAdapter>(
    `/api/v1/workspaces/${workspaceId}/lora-adapters/${adapterId}/validate`
  );
}

// =====================
// Helper: Upload file to presigned URL
// =====================

export async function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Upload failed"));
    });

    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.send(file);
  });
}

// =====================
// Helper: Calculate file hash
// =====================

export async function calculateSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// =====================
// Full upload flow helper
// =====================

export async function uploadLoraAdapterWeights(
  workspaceId: string,
  adapterId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<LoraAdapter> {
  // 1. Get presigned upload URL
  const { upload_url } = await getLoraUploadUrl(workspaceId, file.name);

  // 2. Calculate file hash
  const sha256 = await calculateSha256(file);

  // 3. Upload file to presigned URL
  await uploadFileToPresignedUrl(upload_url, file, onProgress);

  // 4. Register the uploaded weights
  const adapter = await uploadLoraWeights(workspaceId, adapterId, {
    weights_url: upload_url.split("?")[0], // URL without query params
    weights_sha256: sha256,
    size_bytes: file.size,
  });

  // 5. Trigger validation
  return validateLoraAdapter(workspaceId, adapterId);
}

// =====================
// Compatibility Check (Internal API - for reference)
// =====================

export async function checkAdapterCompatibility(
  adapterId: string,
  pipelineBaseModel: string
): Promise<AdapterCompatibility> {
  // This would typically be called by the backend internally
  // Exposed here for potential frontend pre-validation
  return api.get<AdapterCompatibility>(
    `/internal/lora-adapters/${adapterId}/compatibility`,
    { pipeline_base_model: pipelineBaseModel }
  );
}
