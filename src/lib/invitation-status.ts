import type { InvitationSummary } from "./invitations";

type ActivePeriod = Pick<
  InvitationSummary,
  "status" | "trialStartedAt" | "expiresAt"
>;

export type LiveStatus = "draft" | "trial" | "active" | "expired" | "suspended";

const TRIAL_MS = 72 * 60 * 60 * 1000;

/**
 * Status yang sebenarnya saat ini. Di database, undangan yang masa aktifnya
 * lewat masih tertulis "published".
 */
export function getLiveStatus(
  { status, trialStartedAt, expiresAt }: ActivePeriod,
  now: number,
): LiveStatus {
  if (status !== "published") return status;
  if (!expiresAt || Date.parse(expiresAt) <= now) return "expired";
  const isTrial =
    trialStartedAt &&
    Date.parse(expiresAt) <= Date.parse(trialStartedAt) + TRIAL_MS;
  return isTrial ? "trial" : "active";
}

/** Contoh: "2 hari 5 jam", "40 menit" */
export function formatTimeLeft(expiresAt: string, now: number): string {
  const minutes = Math.max(1, Math.floor((Date.parse(expiresAt) - now) / 60000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  if (days > 0) return hours > 0 ? `${days} hari ${hours} jam` : `${days} hari`;
  return hours > 0 ? `${hours} jam` : `${minutes} menit`;
}

/** Keterangan singkat untuk daftar undangan. */
export function describeStatus(
  invitation: ActivePeriod,
  now: number,
): string {
  const { expiresAt } = invitation;
  switch (getLiveStatus(invitation, now)) {
    case "draft":
      return "Draf, belum terbit";
    case "trial":
      return `Uji coba, sisa ${formatTimeLeft(expiresAt!, now)}`;
    case "active":
      return `Terbit, sisa ${formatTimeLeft(expiresAt!, now)}`;
    case "expired":
      return "Masa aktif habis";
    case "suspended":
      return "Dinonaktifkan admin";
  }
}
