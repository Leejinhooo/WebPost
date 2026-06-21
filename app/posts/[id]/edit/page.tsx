"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, type Post } from "@/app/lib/api";
import PostForm from "@/components/PostForm";

function getUserFromStorage() {
  try {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    console.log("[EditPost] 권한 확인");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("로그인이 필요합니다.");
        router.push("/login");
        return;
      }
    } catch {
      alert("브라우저 저장소에 접근할 수 없습니다.");
      router.push("/login");
      return;
    }
    setAuthorized(true);
  }, [router]);

  useEffect(() => {
    if (!authorized || !id) return;

    const postId = Number(id);
    if (isNaN(postId)) {
      alert("유효하지 않은 게시글 ID입니다.");
      router.push("/posts");
      return;
    }

    console.log("[EditPost] 게시글 로드 시작, id:", postId);
    api.posts
      .get(postId)
      .then((data) => {
        const user = getUserFromStorage();
        if (!user || user.id !== data.authorId) {
          alert("수정할 권한이 없습니다.");
          router.push(`/posts/${id}`);
          return;
        }
        console.log("[EditPost] 게시글 로드 성공:", data.title);
        setPost(data);
      })
      .catch(() => {
        alert("게시글을 찾을 수 없습니다.");
        router.push("/posts");
      })
      .finally(() => setLoading(false));
  }, [id, authorized, router]);

  const handleSubmit = async (data: {
    title: string;
    content: string;
    imageUrls: string[];
    deleteImageIds?: number[];
  }) => {
    console.log("[EditPost] 게시글 수정 시작");
    await api.posts.update(Number(id), {
      title: data.title,
      content: data.content,
      imageUrls: data.imageUrls.length > 0 ? data.imageUrls : undefined,
      deleteImageIds: data.deleteImageIds,
    });
    console.log("[EditPost] 게시글 수정 완료");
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

  console.log("[EditPost] 렌더링");

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">게시글 수정</h1>
      <PostForm
        initialTitle={post.title}
        initialContent={post.content}
        initialImages={post.images.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
        }))}
        onSubmit={handleSubmit}
        submitLabel="수정 완료"
      />
    </div>
  );
}
