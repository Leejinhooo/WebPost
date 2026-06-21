"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";
import PostCard from "@/components/PostCard";

export default function PostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.posts
      .list()
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto mt-16 max-w-3xl px-4 text-center text-gray-500">
        불러오는 중...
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
