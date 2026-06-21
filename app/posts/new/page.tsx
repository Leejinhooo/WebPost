"use client";

import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import PostForm from "@/components/PostForm";
import { useEffect, useState } from "react";

export default function NewPostPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("로그인이 필요합니다.");
      router.push("/login");
    } else {
      setAuthorized(true);
    }
  }, [router]);

  const handleSubmit = async (title: string, content: string) => {
    const post = await api.posts.create({ title, content });
    router.push(`/posts/${post.id}`);
  };

  if (!authorized) return null;

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">새 게시글</h1>
      <PostForm onSubmit={handleSubmit} submitLabel="작성 완료" />
    </div>
  );
}
