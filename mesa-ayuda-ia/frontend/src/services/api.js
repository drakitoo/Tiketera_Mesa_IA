import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  timeout: 6000,
});

export function isBackendUnavailable(error) {
  if (!axios.isAxiosError(error)) return false;
  if (["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code)) return true;
  if (error.response?.status >= 500 && error.response.status <= 599) return true;
  if (error.response?.status === 404) {
    const detail = error.response.data?.detail;
    return detail === undefined || detail === "Not Found";
  }
  return false;
}

export async function withLocalFallback(request, fallback) {
  try {
    return { data: await request(), source: "api" };
  } catch (error) {
    if (!isBackendUnavailable(error)) throw error;
    return { data: await fallback(), source: "local" };
  }
}

export function getApiErrorMessage(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).filter(Boolean).join(" ");
  return error.message || "No se pudo completar la solicitud.";
}
