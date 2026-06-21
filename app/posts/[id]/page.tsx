"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";

function getUserFromStorage() {
  try {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: number; username: string } | null>(
    null
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  console.log("[PostDetail] 렌더링, id:", id, "loading:", loading);

  useEffect(() => {
    setUser(getUserFromStorage());
  }, []);

  useEffect(() => {
    const postId = Number(id);
    if (isNaN(postId)) {
      console.error("[PostDetail] 유효하지 않은 ID:", id);
      alert("유효하지 않은 게시글 ID입니다.");
      router.push("/posts");
      return;
    }

    console.log("[PostDetail] API 호출 시작, id:", postId);
    api.posts
      .get(postId)
      .then((data) => {
        console.log("[PostDetail] 게시글 로드 성공:", data.title);
        setPost(data);
      })
      .catch((err) => {
        console.error("[PostDetail] 게시글 로드 실패:", err);
        alert("게시글을 찾을 수 없습니다.");
        router.push("/posts");
      })
      .finally(() => {
        console.log("[PostDetail] 로딩 상태 변경: false");
        setLoading(false);
      });
  }, [id, router]);

  const handleDelete = async () => {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    try {
      await api.posts.delete(Number(id));
      router.push("/posts");
    } catch (err) {
      alert(err instanceof Error ? err.message : "삭제에 실패했습니다.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto mt-16 max-w-2xl px-4 text-center text-gray-500">
        불러오는 중...
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = user?.id === post.authorId;
  const images = post.images || [];

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <button
        onClick={() => router.push("/posts")}
        className="mb-4 text-sm text-blue-600 hover:text-blue-500"
      >
        &larr; 목록으로
      </button>

      <article>
        <h1 className="mb-4 text-3xl font-bold text-gray-900">{post.title}</h1>

        <div className="mb-8 flex items-center gap-3 text-sm text-gray-500">
          <span>{post.author.username}</span>
          <span>|</span>
          <span>{new Date(post.createdAt).toLocaleDateString("ko-KR")}</span>
          {post.updatedAt !== post.createdAt && (
            <>
              <span>|</span>
              <span>
                수정됨: {new Date(post.updatedAt).toLocaleDateString("ko-KR")}
              </span>
            </>
          )}
        </div>

        {images.length > 0 && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setLightboxIndex(i)}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
              >
                <img
                  src={img.imageUrl}
                  alt={`image ${i + 1}`}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </button>
            ))}
          </div>
        )}

        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
          {post.content}
        </div>
      </article>

      {isAuthor && (
        <div className="mt-8 flex gap-3">
          <button
            onClick={() => router.push(`/posts/${post.id}/edit`)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            수정
          </button>
          <button
            onClick={handleDelete}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            삭제
          </button>
        </div>
      )}

      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute right-4 top-4 text-2xl text-white"
          >
            ✕
          </button>

          {lightboxIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(lightboxIndex - 1);
              }}
              className="absolute left-4 text-3xl text-white"
            >
              ‹
            </button>
          )}

          <img
            src={images[lightboxIndex].imageUrl}
            alt={`full image ${lightboxIndex + 1}`}
            className="max-h-full max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {lightboxIndex < images.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(lightboxIndex + 1);
              }}
              className="absolute right-4 text-3xl text-white"
            >
              ›
            </button>
          )}

          <div className="absolute bottom-4 text-sm text-white">
            {lightboxIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </div>
  );
}
