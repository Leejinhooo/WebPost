"use client";

import { useState, useRef, useCallback } from "react";
import { api } from "@/app/lib/api";

interface UploadedImage {
  id?: number;
  imageUrl: string;
  file?: File;
  uploading?: boolean;
}

interface ImageUploaderProps {
  existingImages?: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  onDeletedImageIds?: (ids: number[]) => void;
}

const MAX_FILES = 5;

export default function ImageUploader({
  existingImages = [],
  onImagesChange,
  onDeletedImageIds,
}: ImageUploaderProps) {
  const [images, setImages] = useState<UploadedImage[]>(existingImages);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const updateImages = useCallback(
    (next: UploadedImage[]) => {
      setImages(next);
      onImagesChange(next);
    },
    [onImagesChange]
  );

  const handleFiles = async (files: FileList) => {
    setError("");
    const remaining = MAX_FILES - images.length;
    if (files.length > remaining) {
      setError(`최대 ${MAX_FILES}장까지 업로드 가능합니다. (${remaining}장 남음)`);
      return;
    }

    const valid: File[] = [];
    for (const f of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        setError("jpg, jpeg, png, webp 파일만 업로드 가능합니다.");
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setError("파일 크기는 5MB를 초과할 수 없습니다.");
        return;
      }
      valid.push(f);
    }

    const previews: UploadedImage[] = valid.map((f) => ({
      imageUrl: URL.createObjectURL(f),
      file: f,
      uploading: true,
    }));

    const next = [...images, ...previews];
    updateImages(next);

    try {
      const urls = await api.upload.images(valid);
      const uploaded = next.map((img) => {
        if (img.uploading) {
          const url = urls.shift();
          return url ? { imageUrl: url } : img;
        }
        return img;
      });
      updateImages(uploaded);
    } catch (err) {
      const failed = next.filter((img) => !img.uploading);
      updateImages(failed);
      setError(
        err instanceof Error ? err.message : "업로드에 실패했습니다."
      );
    }
  };

  const removeImage = (index: number) => {
    const img = images[index];
    if (img.id && onDeletedImageIds) {
      onDeletedImageIds([img.id]);
    }
    if (img.file) {
      URL.revokeObjectURL(img.imageUrl);
    }
    const next = images.filter((_, i) => i !== index);
    updateImages(next);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        이미지 (선택, 최대 5장)
      </label>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
          dragOver
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-white hover:border-gray-400"
        }`}
      >
        <p className="text-sm text-gray-500">
          드래그 앤 드롭 또는 클릭하여 파일 선택
        </p>
        <p className="mt-1 text-xs text-gray-400">
          jpg, jpeg, png, webp (최대 5MB)
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {images.map((img, i) => (
            <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200">
              <img
                src={img.imageUrl}
                alt={`preview ${i}`}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3Ctext x='50' y='55' text-anchor='middle' fill='%239ca3af' font-size='10'%3E이미지 오류%3C/text%3E%3C/svg%3E";
                }}
              />
              {img.uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
                </div>
              )}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
