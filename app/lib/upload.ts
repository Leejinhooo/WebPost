import { randomUUID } from "crypto";
import { writeFile, unlink, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

async function ensureUploadDir() {
  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
  } catch {
    // directory exists
  }
}

export interface UploadResult {
  success: true;
  imageUrls: string[];
}

export interface UploadError {
  success: false;
  error: string;
}

export function getExtension(filename: string): string {
  return path.extname(filename).toLowerCase();
}

export function validateFile(
  file: File
): { valid: true } | { valid: false; error: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: "지원되지 않는 파일 형식입니다. (jpg, jpeg, png, webp만 가능)" };
  }

  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: "허용되지 않는 확장자입니다." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "파일 크기는 5MB를 초과할 수 없습니다." };
  }

  return { valid: true };
}

export async function saveFile(file: File): Promise<string> {
  await ensureUploadDir();

  const ext = getExtension(file.name);
  const filename = `${randomUUID()}${ext}`;
  const filePath = path.join(UPLOAD_DIR, filename);

  const buffer = Buffer.from(await file.arrayBuffer());

  const compressed = await sharp(buffer)
    .jpeg({ quality: 80 })
    .webp({ quality: 80 })
    .png({ compressionLevel: 8 })
    .toBuffer();

  await writeFile(filePath, compressed);

  return `/uploads/${filename}`;
}

export async function deleteFile(imageUrl: string) {
  const filename = path.basename(imageUrl);
  const filePath = path.join(UPLOAD_DIR, filename);
  try {
    await unlink(filePath);
  } catch {
    // file may not exist
  }
}

export async function processUpload(
  formData: FormData
): Promise<UploadResult | UploadError> {
  const files: File[] = [];

  for (const [, value] of formData.entries()) {
    if (value instanceof File && value.size > 0) {
      files.push(value);
    }
  }

  if (files.length === 0) {
    return { success: false, error: "업로드할 파일이 없습니다." };
  }

  if (files.length > MAX_FILES) {
    return { success: false, error: `최대 ${MAX_FILES}장까지 업로드 가능합니다.` };
  }

  for (const file of files) {
    const validation = validateFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }
  }

  const imageUrls: string[] = [];
  try {
    for (const file of files) {
      const url = await saveFile(file);
      imageUrls.push(url);
    }
    return { success: true, imageUrls };
  } catch {
    for (const url of imageUrls) {
      await deleteFile(url);
    }
    return { success: false, error: "파일 업로드 중 오류가 발생했습니다." };
  }
}
