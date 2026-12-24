"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authErrorMessage } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/server";

export type AccountFormState = {
  error?: string;
  /** Diisi setelah pendaftaran, saat email masih harus dikonfirmasi. */
  sentTo?: string;
  name?: string;
  email?: string;
};

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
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
  if (password.length < 8) return fail("Password minimal 8 karakter.");
  // Batas teknis Supabase adalah 72 byte.
  if (new TextEncoder().encode(password).length > 72) {
    return fail("Password paling panjang 72 karakter.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${(await headers()).get("origin")}/auth/confirm`,
    },
  });
  if (error) return fail(authErrorMessage(error));
  if (data.session) redirect("/dashboard");
  return { sentTo: email };
}

export async function login(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const email = readText(formData, "email").trim();
  const password = readText(formData, "password");
  if (!email || !password) return { error: "Isi email dan password.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authErrorMessage(error), email };
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  // Hanya perangkat ini. Perangkat lain tetap masuk.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
