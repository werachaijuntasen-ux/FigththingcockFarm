const getApiUrl = () => {
  if (typeof window !== "undefined") {
    // Client-side execution
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      // In local dev, next runs on 3000 and go runs on 8080
      if (window.location.port === "3000") {
        return "http://localhost:8080/api";
      }
    }
    // In production, we proxy /api to the backend via Nginx
    return `${window.location.origin}/api`;
  }
  // Server-side execution (SSR, Prerendering)
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
};

const API_URL = getApiUrl();

// Get token from localstorage safely in Next.js CSR
const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("admin_token");
  }
  return null;
};

// Custom fetch client with auth headers
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  // Set JSON Content-Type by default if there is a body and it is not FormData
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: (credentials: any) => apiFetch("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
};

// Config API
export const configApi = {
  get: () => apiFetch("/config"),
  update: (config: any) => apiFetch("/config", { method: "PUT", body: JSON.stringify(config) }),
};

// Coops API
export const coopsApi = {
  list: () => apiFetch("/coops"),
  create: (coop: any) => apiFetch("/coops", { method: "POST", body: JSON.stringify(coop) }),
  update: (id: string, coop: any) => apiFetch(`/coops/${id}`, { method: "PUT", body: JSON.stringify(coop) }),
  delete: (id: string) => apiFetch(`/coops/${id}`, { method: "DELETE" }),
};

// Breeders API
export const breedersApi = {
  list: (type?: string) => apiFetch(`/breeders${type ? `?type=${encodeURIComponent(type)}` : ""}`),
  create: (breeder: any) => apiFetch("/breeders", { method: "POST", body: JSON.stringify(breeder) }),
  update: (id: string, breeder: any) => apiFetch(`/breeders/${id}`, { method: "PUT", body: JSON.stringify(breeder) }),
  delete: (id: string) => apiFetch(`/breeders/${id}`, { method: "DELETE" }),
};

// Litters API
export const littersApi = {
  list: () => apiFetch("/litters"),
  create: (litter: any) => apiFetch("/litters", { method: "POST", body: JSON.stringify(litter) }),
  update: (id: string, litter: any) => apiFetch(`/litters/${id}`, { method: "PUT", body: JSON.stringify(litter) }),
  delete: (id: string) => apiFetch(`/litters/${id}`, { method: "DELETE" }),
};

// Chickens API
export const chickensApi = {
  list: (filters: { coop?: string; status?: string; sex?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.coop) params.append("coop", filters.coop);
    if (filters.status) params.append("status", filters.status);
    if (filters.sex) params.append("sex", filters.sex);
    const query = params.toString();
    return apiFetch(`/chickens${query ? `?${query}` : ""}`);
  },
  get: (id: string) => apiFetch(`/chickens/${id}`),
  create: (chicken: any) => apiFetch("/chickens", { method: "POST", body: JSON.stringify(chicken) }),
  update: (id: string, chicken: any) => apiFetch(`/chickens/${id}`, { method: "PUT", body: JSON.stringify(chicken) }),
  delete: (id: string) => apiFetch(`/chickens/${id}`, { method: "DELETE" }),
};

// News API
export const newsApi = {
  list: () => apiFetch("/news"),
  create: (news: any) => apiFetch("/news", { method: "POST", body: JSON.stringify(news) }),
  update: (id: string, news: any) => apiFetch(`/news/${id}`, { method: "PUT", body: JSON.stringify(news) }),
  delete: (id: string) => apiFetch(`/news/${id}`, { method: "DELETE" }),
};

// Visitors API
export const visitorsApi = {
  increment: () => apiFetch("/visitors/increment", { method: "POST" }),
  getStats: () => apiFetch("/visitors/stats"),
};

// Upload API
export const uploadApi = {
  uploadImage: (formData: FormData) => apiFetch("/upload", { method: "POST", body: formData }),
};
