import { clearSession, getSession } from "./session";

const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? "";

// Every slice hand-rolls fetch() against VITE_API_URL, so the token is added here once instead of in
// each of their calls. Also turns the API's bodiless 401/403 into the usual { code, message } JSON so
// the slices' response.json() keeps working, and sends the user to sign-in when the session is gone.
export const installAuthFetch = () => {
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!API_BASE_URL || !url.startsWith(API_BASE_URL)) {
      return originalFetch(input, init);
    }

    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const session = getSession();
    if (session) headers.set("Authorization", `Bearer ${session.token}`);

    const response = await originalFetch(input, { ...init, headers });

    if (response.status === 401) {
      clearSession();
      if (!window.location.pathname.startsWith("/sign-in")) {
        window.location.assign("/sign-in?expired=1");
      }
      return jsonResponse(401, "Your session has ended. Please sign in again.");
    }
    if (response.status === 403) {
      return jsonResponse(403, "You do not have permission for this action.");
    }
    return response;
  };
};

const jsonResponse = (code: number, message: string) =>
  new Response(JSON.stringify({ isSuccess: false, code, message, data: null }), {
    status: code,
    headers: { "Content-Type": "application/json" },
  });
