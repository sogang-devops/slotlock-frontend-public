import { mockApi } from "../mock/mockApi";

const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, { method = "GET", body, token, form, csrfToken } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (csrfToken) headers["X-CSRF-Token"] = csrfToken;
  let payload;
  if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    payload = new URLSearchParams(form).toString();
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { method, headers, body: payload, credentials: "include" });
  } catch {
    // 서버에 닿지 못한 경우(오프라인, 서버 중지 등)를 응답 오류와 구분한다.
    const err = new Error("Network error");
    err.status = 0;
    err.network = true;
    throw err;
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }
  if (!res.ok) {
    const detail = data?.detail;
    const msg = typeof detail === "string" ? detail : Array.isArray(detail) ? detail.map((d) => d.msg).join(", ") : res.statusText;
    const err = new Error(msg || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

const realApi = {
  register: (body) => request("/api/auth/register", { method: "POST", body }),
  login: (loginId, password) =>
    request("/api/auth/login", { method: "POST", body: { login_id: loginId, password } }),
  refresh: (csrfToken) => request("/api/auth/refresh", { method: "POST", csrfToken }),
  logout: (csrfToken) => request("/api/auth/logout", { method: "POST", csrfToken }),
  me: (token) => request("/api/auth/me", { token }),
  spaces: (token) => request("/api/spaces", { token }),
  space: (id, token) => request(`/api/spaces/${id}`, { token }),
  slots: (id, date, token) => request(`/api/spaces/${id}/slots?date=${date}`, { token }),
  book: (body, token) => request("/api/reservations", { method: "POST", body, token }),
  mine: (token) => request("/api/reservations/mine", { token }),
  cancel: (id, token) => request(`/api/reservations/${id}/cancel`, { method: "POST", token }),
  checkIn: (id, token) => request(`/api/reservations/${id}/check-in`, { method: "POST", token }),
  checkOut: (id, token) => request(`/api/reservations/${id}/check-out`, { method: "POST", token }),
  settings: (token) => request("/api/admin/settings", { token }),
  updateSettings: (body, token) => request("/api/admin/settings", { method: "PUT", body, token }),
  adminReservations: (date, spaceId, token) =>
    request(
      `/api/admin/reservations?date=${date}${spaceId ? `&space_id=${spaceId}` : ""}`,
      { token }
    ),
  createBlock: (body, token) => request("/api/admin/blocks", { method: "POST", body, token }),
  pushConfig: () => request("/api/push/config"),
  pushSubscribe: (subscription, token) =>
    request("/api/push/subscribe", { method: "POST", body: subscription, token }),
  pushUnsubscribe: (endpoint, token) =>
    request("/api/push/unsubscribe", { method: "POST", body: { endpoint }, token }),
  pushTest: (token) => request("/api/push/test", { method: "POST", token }),
};

// 개발용: VITE_USE_MOCK=true 이면 백엔드 대신 src/mock/mockApi.js 를 쓴다 (npm run dev:mock).
export const api = import.meta.env.VITE_USE_MOCK === "true" ? mockApi : realApi;
