const API_BASE = "";
const FETCH_TIMEOUT = 10000;

function getLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn(`localStorage 접근 실패 (${key}):`, e);
    return null;
  }
}

function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getLocalStorage("token");
  console.log(`[API] 요청 시작: ${options.method || "GET"} ${endpoint}`, token ? "(인증됨)" : "(비인증)");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(`[API] 요청 실패: ${endpoint}`, res.status, data);
      throw new Error(data.error || "요청에 실패했습니다.");
    }

    console.log(`[API] 요청 성공: ${endpoint}`);
    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      console.error(`[API] 타임아웃: ${endpoint}`);
      throw new Error("요청 시간이 초과되었습니다. 네트워크를 확인해주세요.");
    }
    console.error(`[API] 오류: ${endpoint}`, err);
    throw err;
  }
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
    create: (body: { title: string; content: string; imageUrls?: string[] }) =>
      request<Post>("/api/posts", { method: "POST", body: JSON.stringify(body) }),
    update: (id: number, body: { title: string; content: string; imageUrls?: string[]; deleteImageIds?: number[] }) =>
      request<Post>(`/api/posts/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: number) =>
      request<{ message: string }>(`/api/posts/${id}`, { method: "DELETE" }),
  },
  upload: {
    images: async (files: File[]): Promise<string[]> => {
      const token = getLocalStorage("token");
      const formData = new FormData();
      files.forEach((f) => formData.append("file", f));

      try {
        const res = await fetchWithTimeout("/api/upload", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "업로드에 실패했습니다.");
        return data.imageUrls;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          throw new Error("업로드 시간이 초과되었습니다.");
        }
        throw err;
      }
    },
  },
};

export interface PostImage {
  id: number;
  imageUrl: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  authorId: number;
  author: { id: number; username: string };
  images: PostImage[];
  createdAt: string;
  updatedAt: string;
}
