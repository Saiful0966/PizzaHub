const TOKEN_STORAGE_KEY = "pizzahub_jwt_token";
const EMAIL_STORAGE_KEY = "pizzahub_jwt_email";

export function getApiBaseUrl(): string {
  const envUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();
  return (envUrl || "http://localhost:5000").replace(/\/+$/, "");
}

export function getStoredJwtToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearJwtToken(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  window.sessionStorage.removeItem(EMAIL_STORAGE_KEY);
}

export async function requestFreshJwtToken(
  email: string
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail) return null;

  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail }),
    });
    if (!res.ok) return null;

    const data = await res.json();
    if (data?.token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      window.sessionStorage.setItem(EMAIL_STORAGE_KEY, cleanEmail);
      return data.token as string;
    }
    return null;
  } catch {
    return null;
  }
}

export async function ensureJwtToken(
  email?: string | null
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const cleanEmail = (email || "").trim().toLowerCase();

  if (!cleanEmail) {
    return getStoredJwtToken();
  }

  const existingToken = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  const existingEmail = window.sessionStorage.getItem(EMAIL_STORAGE_KEY);

  if (existingToken && existingEmail === cleanEmail) {
    return existingToken;
  }

  return requestFreshJwtToken(cleanEmail);
}

export async function fetchWithJwt(
  input: string,
  init: RequestInit = {},
  email?: string | null
): Promise<Response> {
  const cleanEmail = (email || "").trim().toLowerCase();
  let token = (await ensureJwtToken(cleanEmail)) || getStoredJwtToken();

  const buildRequest = (jwtToken: string | null) => {
    const headers = new Headers(init.headers || {});
    if (jwtToken) {
      headers.set("Authorization", `Bearer ${jwtToken}`);
    }
    return fetch(input, {
      ...init,
      headers,
    });
  };

  let response = await buildRequest(token);

  // যদি 401 আসে এবং email জানা থাকে, তাহলে নতুন টোকেন নিয়ে একবার রিট্রাই করবে
  if (response.status === 401 && cleanEmail) {
    clearJwtToken();
    token = await requestFreshJwtToken(cleanEmail);
    if (token) {
      response = await buildRequest(token);
    }
  }

  return response;
}