import type { Post } from "@/app/lib/api";

export default function PostCard({ post }: { post: Post }) {
  const thumbnail = post.images?.[0]?.imageUrl;

  return (
    <div className="flex gap-4 rounded-lg border border-gray-200 bg-white p-4 hover:border-gray-300 hover:shadow-sm transition-all">
      {thumbnail && (
        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100 sm:h-24 sm:w-24">
          <img
            src={thumbnail}
            alt="thumbnail"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="mb-1 truncate text-lg font-semibold text-gray-900">
          {post.title}
        </h2>
        <p className="mb-2 line-clamp-2 text-sm text-gray-600">
          {post.content}
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>{post.author.username}</span>
          <span>·</span>
          <span>{new Date(post.createdAt).toLocaleDateString("ko-KR")}</span>
          {post.images && post.images.length > 1 && (
            <>
              <span>·</span>
              <span>+{post.images.length - 1}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
