import type { Post } from "@/app/lib/api";

export default function PostCard({ post }: { post: Post }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 hover:border-gray-300 hover:shadow-sm transition-all">
      <h2 className="mb-2 text-lg font-semibold text-gray-900">
        {post.title}
      </h2>
      <p className="mb-3 line-clamp-2 text-sm text-gray-600">
        {post.content}
      </p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{post.author.username}</span>
        <span>{new Date(post.createdAt).toLocaleDateString("ko-KR")}</span>
      </div>
    </div>
  );
}
