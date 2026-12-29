"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authErrorMessage } from "@/lib/auth-errors";
import { isGoogleLoginReady } from "@/lib/google-login";
import {
  getPendingDraft,
  openAfterSignIn,
  toStoredDraft,
} from "@/lib/pending-draft";
import { createClient, createStatelessClient } from "@/lib/supabase/server";

export type AccountFormState = {
  error?: string;
  /** Diisi setelah link dikirim ke email ini. */
  sentTo?: string;
  /** Nama undangan yang ikut tersimpan bersama akun baru. */
  draftTitle?: string;
  name?: string;
  email?: string;
};

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function checkNewPassword(password: string): string | undefined {
  if (password.length < 8) return "Password minimal 8 karakter.";
  // Batas teknis Supabase adalah 72 byte.
  if (new TextEncoder().encode(password).length > 72) {
    return "Password paling panjang 72 karakter.";
  }
}

async function siteUrl(path: string) {
  return `${(await headers()).get("origin")}${path}`;
}

export async function register(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const name = readText(formData, "name").trim();
  const email = readText(formData, "email").trim();
  const password = readText(formData, "password");
  const fail = (error: string) => ({ error, name, email });

  if (!name) return fail("Isi nama Anda.");
  if (name.length > 100) return fail("Nama paling panjang 100 huruf.");
  if (!email.includes("@")) return fail("Isi alamat email yang benar.");
  const passwordError = checkNewPassword(password);
  if (passwordError) return fail(passwordError);

  const draft = await getPendingDraft();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
        ...(draft && { new_draft: toStoredDraft(draft) }),
      },
      emailRedirectTo: await siteUrl("/auth/confirm"),
    },
  });
  if (error) return fail(authErrorMessage(error));
  if (data.session && data.user) {
    redirect(await openAfterSignIn(supabase, data.user));
  }
  return { sentTo: email, draftTitle: draft?.values.title };
}

export async function login(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const email = readText(formData, "email").trim();
  const password = readText(formData, "password");
  if (!email || !password) return { error: "Isi email dan password.", email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    const isGoogleHintUseful =
      isGoogleLoginReady && error.code === "invalid_credentials";
    return {
      error:
        authErrorMessage(error) +
        (isGoogleHintUseful
          ? " Kalau dulu mendaftar lewat Google, tekan tombol Google."
          : ""),
      email,
    };
  }
  redirect(await openAfterSignIn(supabase, data.user));
}

export async function logout() {
  const supabase = await createClient();
  // Hanya perangkat ini. Perangkat lain tetap masuk.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function requestPasswordReset(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const email = readText(formData, "email").trim();
  if (!email.includes("@")) {
    return { error: "Isi alamat email yang benar.", email };
  }

  // Supabase tidak memberi tahu apakah emailnya terdaftar.
  const { error } = await createStatelessClient().auth.resetPasswordForEmail(
    email,
    { redirectTo: await siteUrl("/reset-password") },
  );
  if (error) return { error: authErrorMessage(error), email };
  return { sentTo: email };
}

export type ResetPasswordState = {
  error?: string;
  isLinkInvalid?: boolean;
  isDone?: boolean;
};

export async function resetPassword(
  _previous: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const password = readText(formData, "password");
  const passwordError = checkNewPassword(password);
  if (passwordError) return { error: passwordError };

  const { auth } = createStatelessClient();
  const session = await auth.setSession({
    access_token: readText(formData, "accessToken"),
    refresh_token: readText(formData, "refreshToken"),
  });
  if (session.error) return { isLinkInvalid: true };

  const { error } = await auth.updateUser({ password });
  if (error) return { error: authErrorMessage(error) };

  // Orang lain yang mungkin sudah masuk ke akun ini ikut dikeluarkan.
  const { error: signOutError } = await auth.signOut({ scope: "global" });
  if (signOutError) console.error("Gagal mengeluarkan:", signOutError.message);
  return { isDone: true };
}
