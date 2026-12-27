import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import {
  cardClass,
  inputClass,
  primaryButtonClass,
  smallButtonClass,
  textLinkClass,
} from "@/components/form-styles";
import { StatusBadge } from "@/components/dashboard/status-badge";
import {
  ADMIN_PAGE_SIZE,
  type AdminInvitation,
  requireAdmin,
  searchInvitations,
} from "@/lib/admin";
import {
  describeStatus,
  getLiveStatus,
  type LiveStatus,
} from "@/lib/invitation-status";

const filters: Record<LiveStatus, string> = {
  trial: "Uji coba",
  active: "Terbit",
  expired: "Habis",
  suspended: "Dinonaktifkan",
  draft: "Draf",
};

function isLiveStatus(value: unknown): value is LiveStatus {
  return typeof value === "string" && Object.hasOwn(filters, value);
}

/** Link undangan yang ditempel dari WhatsApp cukup dicari alamatnya. */
function toKeyword(input: string): string {
  const text = input.trim().slice(0, 200);
  const path = /^(?:https?:\/\/)?[^\s/]+\/([a-z0-9-]+)\/?(?:[?#]\S*)?$/i.exec(
    text,
  );
  return path ? path[1] : text;
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const query = await searchParams;
  const input = typeof query.cari === "string" ? query.cari : "";
  const status = isLiveStatus(query.status) ? query.status : undefined;
  const page = Math.min(
    Math.max(1, Math.floor(Number(query.halaman)) || 1),
    9999,
  );
  const { invitations, total } = await searchInvitations(
    toKeyword(input),
    status,
    page,
  );
  const now = new Date().getTime();
  const lastPage = Math.ceil(total / ADMIN_PAGE_SIZE);

  const link = (nextStatus: LiveStatus | undefined, nextPage = 1) => {
    const next = new URLSearchParams();
    if (input) next.set("cari", input);
    if (nextStatus) next.set("status", nextStatus);
    if (nextPage > 1) next.set("halaman", String(nextPage));
    return next.size > 0 ? `/admin?${next}` : "/admin";
  };

  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
        Undangan pelanggan
      </h1>
      <Form action="/admin" className="mt-5">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="cari" className="font-medium">
          Cari undangan
        </label>
        <div className="flex items-end gap-2">
          <input
            id="cari"
            name="cari"
            type="search"
            // Mengikuti alamat saat berpindah halaman.
            key={input}
            defaultValue={input}
            maxLength={200}
            placeholder="Nama, link, atau email"
            className={inputClass}
          />
          <button type="submit" className={primaryButtonClass}>
            <Search aria-hidden className="size-5 sm:hidden" />
            <span className="sr-only sm:not-sr-only">Cari</span>
          </button>
        </div>
      </Form>

      <nav aria-label="Saring status" className="mt-4">
        <ul className="flex flex-wrap gap-2">
          {[undefined, ...(Object.keys(filters) as LiveStatus[])].map((key) => (
            <li key={key ?? "semua"}>
              <Link
                href={link(key)}
                aria-current={key === status ? "true" : undefined}
                scroll={false}
                className={`${smallButtonClass} aria-current:border-invits-cokelat aria-current:bg-invits-cokelat aria-current:text-white`}
              >
                {key ? filters[key] : "Semua"}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {invitations.length > 0 ? (
        <>
          <p className="mt-6 text-invits-redup">{total} undangan</p>
          <ul className="mt-3 space-y-3">
            {invitations.map((invitation) => (
              <li key={invitation.id}>
                <InvitationRow invitation={invitation} now={now} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className={`${cardClass} mt-6`}>
          <p>Tidak ada undangan yang cocok.</p>
          {(input || status || page > 1) && (
            <Link href="/admin" className={textLinkClass}>
              Tampilkan semua
            </Link>
          )}
        </div>
      )}

      {lastPage > 1 && (
        <nav
          aria-label="Halaman undangan"
          className="mt-5 flex flex-wrap items-center gap-x-5"
        >
          {page > 1 && (
            <Link href={link(status, page - 1)} className={textLinkClass}>
              Lebih baru
            </Link>
          )}
          <span>
            Halaman {page} dari {lastPage}
          </span>
          {page < lastPage && (
            <Link href={link(status, page + 1)} className={textLinkClass}>
              Lebih lama
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

function InvitationRow({
  invitation,
  now,
}: {
  invitation: AdminInvitation;
  now: number;
}) {
  return (
    <Link
      href={`/admin/undangan/${invitation.id}`}
      className="block rounded-3xl border border-invits-garis bg-white p-5 transition-colors hover:border-invits-tepi hover:bg-invits-krem motion-reduce:transition-none"
    >
      <StatusBadge status={getLiveStatus(invitation, now)}>
        {describeStatus(invitation, now)}
      </StatusBadge>
      <h2 className="mt-3 text-lg leading-snug font-semibold wrap-anywhere">
        {invitation.title}
      </h2>
      <p className="wrap-anywhere text-invits-redup">/{invitation.slug}</p>
      <p className="mt-2 text-sm wrap-anywhere">
        {invitation.ownerName && `${invitation.ownerName}, `}
        {invitation.ownerEmail}
      </p>
    </Link>
  );
}
