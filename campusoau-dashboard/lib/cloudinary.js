import { api } from "./api";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export async function uploadCloudinaryImage(file, kind) {
  if (!file?.type?.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Each image must be 8 MB or smaller.");

  const signatureResponse = await api.post("/uploads/signature", { kind });
  const signature = signatureResponse.data;
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signature.apiKey);
  body.append("timestamp", String(signature.timestamp));
  body.append("folder", signature.folder);
  body.append("public_id", signature.publicId);
  body.append("signature", signature.signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
    { method: "POST", body }
  );
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Cloudinary returned an unreadable upload response.");
  }
  if (!response.ok || !result.secure_url || !result.public_id) {
    throw new Error(result.error?.message || "The image upload failed.");
  }
  return { url: result.secure_url, publicId: result.public_id };
}
