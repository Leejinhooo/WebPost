"use client";

import { useState } from "react";
import ImageUploader from "./ImageUploader";

interface PostFormProps {
  initialTitle?: string;
  initialContent?: string;
  initialImages?: { id?: number; imageUrl: string }[];
  onSubmit: (data: {
    title: string;
    content: string;
    imageUrls: string[];
    deleteImageIds?: number[];
  }) => Promise<void>;
  submitLabel: string;
}

export default function PostForm({
  initialTitle = "",
  initialContent = "",
  initialImages = [],
  onSubmit,
  submitLabel,
}: PostFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<
    { id?: number; imageUrl: string }[]
  >(initialImages);
  const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("제목을 입력해주세요.");
      return;
    }
    if (!content.trim()) {
      setError("내용을 입력해주세요.");
      return;
    }

    setLoading(true);
    try {
      const imageUrls = uploadedImages
        .filter((img) => !img.id)
        .map((img) => img.imageUrl);

      await onSubmit({
        title,
        content,
        imageUrls,
        deleteImageIds: deletedImageIds.length > 0 ? deletedImageIds : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          제목
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="제목을 입력하세요"
        />
      </div>

      <div>
        <label
          htmlFor="content"
          className="block text-sm font-medium text-gray-700"
        >
          내용
        </label>
        <textarea
          id="content"
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 block w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="내용을 입력하세요"
        />
      </div>

      <ImageUploader
        existingImages={initialImages}
        onImagesChange={(imgs) => {
          setUploadedImages(imgs);
        }}
        onDeletedImageIds={(ids) =>
          setDeletedImageIds((prev) => [...prev, ...ids])
        }
      />

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {loading ? "처리 중..." : submitLabel}
      </button>
    </form>
  );
}
