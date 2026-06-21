"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: number; username: string } | null>(
    null
  );

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    api.posts
      .get(Number(id))
      .then(setPost)
      .catch(() => {
        alert("게시글을 찾을 수 없습니다.");
        router.push("/posts");
      })
      .finally(() => setLoading(false));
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
    </div>
  );
}
