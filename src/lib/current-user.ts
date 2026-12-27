import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";

/**
 * Id dan email dari sesi, tanpa bertanya ke database. Pengunjung tanpa akun
 * diarahkan ke /login.
 */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { sub: id, email = "" } = data.claims;
  return { id, email };
});

/** Akun yang sedang masuk, lengkap dengan nama dan perannya. */
export const getCurrentUser = cache(async () => {
  const { id, email } = await requireUser();
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Profil gagal dibaca: ${error.message}`);

  return {
    id,
    email,
    name: profile?.full_name ?? "",
    isAdmin: profile?.role === "admin",
  };
});
