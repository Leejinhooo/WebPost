const API_BASE = "";

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "요청에 실패했습니다.");
  }

  return data;
}

export const api = {
  auth: {
    register: (body: { username: string; password: string; email?: string }) =>
      request<{ id: number; username: string; email: string | null }>(
        "/api/auth/register",
        { method: "POST", body: JSON.stringify(body) }
      ),
    login: (body: { username: string; password: string }) =>
      request<{ token: string; user: { id: number; username: string; email: string | null } }>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify(body) }
      ),
  },
  posts: {
    list: () =>
      request<Post[]>("/api/posts"),
    get: (id: number) =>
      request<Post>(`/api/posts/${id}`),
    create: (body: { title: string; content: string }) =>
      request<Post>("/api/posts", { method: "POST", body: JSON.stringify(body) }),
    update: (id: number, body: { title: string; content: string }) =>
      request<Post>(`/api/posts/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: number) =>
      request<{ message: string }>(`/api/posts/${id}`, { method: "DELETE" }),
  },
};

export interface Post {
  id: number;
  title: string;
  content: string;
  authorId: number;
  author: { id: number; username: string };
  createdAt: string;
  updatedAt: string;
}
