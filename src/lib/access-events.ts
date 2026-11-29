import { supabase } from "@/lib/supabase";

const PRODUCTION_API_BASE_URL = "https://app.pollean.com/api/v1";

declare const __POLLEN_VERCEL_ENV__: string;

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(
      /^http:\/\/((?:app\.)?pollean\.com)/,
      "https://$1"
    );
  }
  if (__POLLEN_VERCEL_ENV__ === "production") return PRODUCTION_API_BASE_URL;
  return "/api/v1";
}

type AccessEvent = "login" | "logout" | "login_failed";

export async function reportAccessEvent(
  event: AccessEvent,
  options?: { email?: string }
): Promise<void> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (event !== "login_failed") {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }
    }
    await fetch(`${resolveApiBaseUrl()}/auth/access-event`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        event,
        email: options?.email,
        portal: "admin",
      }),
    });
  } catch {
    // Access logging must never block sign-in or sign-out.
  }
}
