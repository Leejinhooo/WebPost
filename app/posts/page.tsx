"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";
import PostCard from "@/components/PostCard";

export default function PostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  console.log("[PostsPage] 렌더링, loading:", loading, "posts:", posts.length);

  useEffect(() => {
    console.log("[PostsPage] useEffect 실행 - API 호출 시작");
    api.posts
      .list()
      .then((data) => {
        console.log("[PostsPage] 게시글 로드 성공:", data.length, "개");
        setPosts(data);
      })
      .catch((err) => {
        console.error("[PostsPage] 게시글 로드 실패:", err);
        setError(err instanceof Error ? err.message : "게시글을 불러올 수 없습니다.");
      })
      .finally(() => {
        console.log("[PostsPage] 로딩 상태 변경: false");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="mx-auto mt-16 max-w-3xl px-4 text-center text-gray-500">
        불러오는 중...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-16 max-w-3xl px-4 text-center">
        <div className="rounded-lg border border-red-200 bg-red-50 p-8">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 max-w-3xl px-4">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">게시글 목록</h1>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
          게시글이 없습니다.
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <button
              key={post.id}
              onClick={() => router.push(`/posts/${post.id}`)}
              className="text-left"
            >
              <PostCard post={post} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
