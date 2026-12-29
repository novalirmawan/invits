import "server-only";
import { createHash, randomBytes } from "node:crypto";

// Masuk dengan Google dijalankan sendiri, bukan lewat signInWithOAuth, supaya
// Google menampilkan invits.net dan bukan alamat supabase.co.

const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";

/** Tombolnya baru tampil setelah kedua kuncinya diisi di Vercel. */
export const isGoogleLoginReady = Boolean(clientId && clientSecret);

export const ATTEMPT_COOKIE = "masuk-google";
export const ATTEMPT_COOKIE_PATH = "/auth/google";

/** Kode acak satu percobaan masuk, disimpan di cookie sampai Google kembali. */
export type LoginAttempt = { state: string; nonce: string; verifier: string };

const randomCode = () => randomBytes(32).toString("base64url");

export function createAttempt(): LoginAttempt {
  return { state: randomCode(), nonce: randomCode(), verifier: randomCode() };
}

export function readAttempt(cookie: string | undefined): LoginAttempt | null {
  try {
    const value = JSON.parse(cookie ?? "");
    const isValid = [value.state, value.nonce, value.verifier].every(
      (code) => typeof code === "string" && code.length > 0,
    );
    return isValid ? value : null;
  } catch {
    return null;
  }
}

/** Harus sama persis dengan alamat yang didaftarkan di Google Cloud. */
const callbackUrl = (origin: string) => `${origin}/auth/google/callback`;

export function googleLoginUrl(origin: string, attempt: LoginAttempt) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl(origin),
    response_type: "code",
    scope: "openid email profile",
    state: attempt.state,
    // Supabase mencocokkan nonce asli dengan sidik SHA-256 di token Google.
    nonce: createHash("sha256").update(attempt.nonce).digest("hex"),
    code_challenge: createHash("sha256")
      .update(attempt.verifier)
      .digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url;
}

/** Menukar kode dari Google dengan token identitas pengguna. */
export async function exchangeGoogleCode(
  origin: string,
  code: string,
  verifier: string,
): Promise<string> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: callbackUrl(origin),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json();
  if (!response.ok || typeof data.id_token !== "string") {
    throw new Error(`Google menjawab ${response.status}: ${data.error}`);
  }
  return data.id_token;
}
