"use client";

import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import PostForm from "@/components/PostForm";
import { useEffect, useState } from "react";

export default function NewPostPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    console.log("[NewPost] 권한 확인");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("로그인이 필요합니다.");
        router.push("/login");
      } else {
        setAuthorized(true);
      }
    } catch {
      alert("브라우저 저장소에 접근할 수 없습니다.");
      router.push("/login");
    } finally {
      setChecking(false);
    }
  }, [router]);

  const handleSubmit = async (data: {
    title: string;
    content: string;
    imageUrls: string[];
  }) => {
    console.log("[NewPost] 게시글 작성 시작");
    const post = await api.posts.create({
      title: data.title,
      content: data.content,
      imageUrls: data.imageUrls.length > 0 ? data.imageUrls : undefined,
    });
    console.log("[NewPost] 게시글 작성 완료, id:", post.id);
    router.push(`/posts/${post.id}`);
  };

  if (checking) return null;
  if (!authorized) return null;
  console.log("[NewPost] 렌더링");

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">새 게시글</h1>
      <PostForm onSubmit={handleSubmit} submitLabel="작성 완료" />
    </div>
  );
}
