import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCurrentUser } from "./current-user";
import type { LiveStatus } from "./invitation-status";
import type { InvitationStatus } from "./invitations";
import { createClient } from "./supabase/server";

/** Selain admin melihat "tidak ditemukan". Database juga memeriksa sendiri. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user.isAdmin) notFound();
  return user;
}

export const ADMIN_PAGE_SIZE = 20;

/** Nomor halaman dari alamat, misalnya "?halaman=2" */
export function readPage(value: unknown): number {
  return Math.min(Math.max(1, Math.floor(Number(value)) || 1), 9999);
}

export type AdminInvitation = {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  themeId: string;
  trialStartedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  ownerName: string;
  ownerEmail: string;
  /** Nama mempelai dan acara sudah diisi */
  isPublishable: boolean;
};

type Row = {
  id: string;
  title: string | null;
  slug: string;
  status: InvitationStatus;
  theme_id: string;
  trial_started_at: string | null;
  expires_at: string | null;
  created_at: string;
  owner_name: string;
  owner_email: string | null;
  is_publishable: boolean;
  total: number;
};

async function listInvitations(args: {
  search?: string;
  live_status?: LiveStatus;
  page_number?: number;
  target?: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_invitations", args);
  // 42501: database menolak karena bukan admin.
  if (error?.code === "42501") notFound();
  // 22P02: id di alamat bukan UUID.
  if (error?.code === "22P02") return { invitations: [], total: 0 };
  if (error) throw new Error(`Daftar undangan gagal dibaca: ${error.message}`);
  const rows: Row[] = data;
  return {
    total: rows[0]?.total ?? 0,
    invitations: rows.map((row): AdminInvitation => ({
      id: row.id,
      title: row.title || row.slug,
      slug: row.slug,
      status: row.status,
      themeId: row.theme_id,
      trialStartedAt: row.trial_started_at,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      ownerName: row.owner_name,
      ownerEmail: row.owner_email ?? "",
      isPublishable: row.is_publishable,
    })),
  };
}

export function searchInvitations(
  search: string,
  status: LiveStatus | undefined,
  page: number,
) {
  return listInvitations({ search, live_status: status, page_number: page });
}

export const getAdminInvitation = cache(async (id: string) => {
  const { invitations } = await listInvitations({ target: id });
  return invitations[0] ?? null;
});

export type ActivationLogRow = {
  id: number;
  is_trial: boolean;
  old_status: InvitationStatus;
  new_status: InvitationStatus;
  new_expires_at: string | null;
  created_at: string;
  /** Diisi kalau perubahannya karena pembayaran otomatis */
  payment_id: string | null;
  actor: { full_name: string } | null;
};

/** 50 perubahan terakhir, terbaru dulu. */
export async function getActivationLog(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activation_log")
    .select(
      "id, is_trial, old_status, new_status, new_expires_at, created_at, payment_id, actor:profiles(full_name)",
    )
    .eq("invitation_id", id)
    .order("id", { ascending: false })
    .limit(50)
    .overrideTypes<ActivationLogRow[], { merge: false }>();
  if (error?.code === "22P02") return [];
  if (error) throw new Error(`Riwayat gagal dibaca: ${error.message}`);
  return data;
}

export type AdminUser = {
  id: string;
  full_name: string;
  email: string | null;
  is_admin: boolean;
  is_confirmed: boolean;
  has_used_trial: boolean;
  created_at: string;
  invitation_count: number;
  active_count: number;
};

export async function searchUsers(search: string, page: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_users", {
    search,
    page_number: page,
  });
  if (error?.code === "42501") notFound();
  if (error) throw new Error(`Daftar pengguna gagal dibaca: ${error.message}`);
  const users: (AdminUser & { total: number })[] = data;
  return { users, total: users[0]?.total ?? 0 };
}

type CatalogItem = {
  id: string;
  isActive: boolean;
  /** Jumlah undangan yang memakainya */
  usage: number;
};
export type AdminTheme = CatalogItem & {
  name: string;
  /** Demonya sudah punya isi sendiri. Kosong sebelum SQL demo dijalankan. */
  hasDemo?: boolean;
};
export type AdminTrack = CatalogItem & {
  title: string;
  url: string;
  /** Diputar di demo tema yang belum punya musik sendiri */
  isDemo: boolean;
};

export async function getAdminCatalog(): Promise<{
  themes: AdminTheme[];
  music: AdminTrack[];
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_catalog");
  if (error?.code === "42501") notFound();
  if (error) throw new Error(`Katalog gagal dibaca: ${error.message}`);
  return data;
}
