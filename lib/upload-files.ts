import { FriendlyError } from "./account-api";

// Broad image filters let the native Photos picker export its original format.
// The client and server still validate the actual file after selection.
export const PHOTO_ACCEPT = "image/*";
export const WORK_ACCEPT = `${PHOTO_ACCEPT},application/pdf,.pdf`;
export const UPLOAD_FORMAT_MESSAGE =
  "Choose a JPG, PNG, WebP, HEIC, or HEIF image, or a PDF. Other file types can’t be read yet.";

const TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
  "application/pdf",
]);
const EXTENSION_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  pdf: "application/pdf",
};

export function normalizeUploadFile(file: File): File {
  let type = file.type.toLowerCase();
  if (["", "application/octet-stream", "binary/octet-stream"].includes(type)) {
    const extension = file.name.match(/\.([^.]+)$/)?.[1].toLowerCase();
    type = (extension && EXTENSION_TYPES[extension]) || "";
  }
  if (!TYPES.has(type)) throw new FriendlyError(UPLOAD_FORMAT_MESSAGE);
  return type === file.type
    ? file
    : new File([file], file.name, { type, lastModified: file.lastModified });
}

/** The part of a photo's top that is painted white before anything reads it, to keep a name off the page that is sent to be
 * read (mask_header in backend/gap/storage.py; the two go together). */
export const COVERED_TOP = 0.06;

/** A photo that is too many bytes to send, made smaller here in the browser. Null when this browser can't open it. */
export async function shrinkPhoto(file: File, maxBytes: number): Promise<File | null> {
  if (!file.type.startsWith("image/")) return null;
  try {
    const picture = await createImageBitmap(file);
    for (const side of [4000, 2600]) {
      const scale = Math.min(1, side / Math.max(picture.width, picture.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(picture.width * scale);
      canvas.height = Math.round(picture.height * scale);
      canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9));
      if (blob && blob.size && blob.size <= maxBytes)
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: file.lastModified });
    }
  } catch {
    // This browser can't open the photo. The message about its size stands.
  }
  return null;
}

export function isHeifFile(file: File): boolean {
  return /^image\/hei[cf](?:-sequence)?$/.test(file.type);
}
