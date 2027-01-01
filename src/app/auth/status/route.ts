import { type AccountStatus, visitorStatus } from "@/lib/account-status";
import { getMyInvitations } from "@/lib/invitations";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/**
 * Halaman depan sama untuk semua orang supaya cepat, jadi status akun
 * ditanyakan terpisah. Di sini sesi lama juga bisa diperbarui dengan aman.
 */
export async function GET() {
  return Response.json(await readStatus(), {
    headers: { "cache-control": "private, no-store" },
  });
}

async function readStatus(): Promise<AccountStatus> {
  if (!supabaseUrl || !supabaseKey) return visitorStatus;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return visitorStatus;
  const invitations = await getMyInvitations();
  return {
    isSignedIn: true,
    hasInvitations: invitations.length > 0,
    hasDraft: invitations.some(({ status }) => status === "draft"),
  };
}
