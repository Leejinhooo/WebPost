"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";
import PostForm from "@/components/PostForm";

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("로그인이 필요합니다.");
      router.push("/login");
      return;
    }
    setAuthorized(true);
  }, [router]);

  useEffect(() => {
    if (!authorized || !id) return;
    api.posts
      .get(Number(id))
      .then((data) => {
        const stored = localStorage.getItem("user");
        const user = stored ? JSON.parse(stored) : null;
        if (!user || user.id !== data.authorId) {
          alert("수정할 권한이 없습니다.");
          router.push(`/posts/${id}`);
          return;
        }
        setPost(data);
      })
      .catch(() => {
        alert("게시글을 찾을 수 없습니다.");
        router.push("/posts");
      })
      .finally(() => setLoading(false));
  }, [id, authorized, router]);

  const handleSubmit = async (title: string, content: string) => {
    await api.posts.update(Number(id), { title, content });
    router.push(`/posts/${id}`);
  };

  if (!authorized || loading) {
    return (
      <div className="mx-auto mt-16 max-w-2xl px-4 text-center text-gray-500">
        불러오는 중...
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">게시글 수정</h1>
      <PostForm
        initialTitle={post.title}
        initialContent={post.content}
        onSubmit={handleSubmit}
        submitLabel="수정 완료"
      />
    </div>
  );
}
