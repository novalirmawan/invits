import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RsvpControls } from "@/components/dashboard/rsvp-controls";
import { cardClass, cardTitleClass } from "@/components/form-styles";
import { formatDateTime } from "@/lib/format-date";
import { parseGuestName } from "@/lib/guest-name";
import { getMyInvitation, withMyInvitation } from "@/lib/invitations";
import {
  getMyRsvps,
  getRsvpTotals,
  isRsvpFilter,
  RSVPS_PER_PAGE,
  type RsvpFilter,
  rsvpFilters,
  type RsvpRow,
} from "@/lib/rsvp-recap";
import { getDemoThemeId } from "@/lib/theme-demo";
import { ExcelLink } from "@/components/dashboard/excel-link";
import { FilterLink } from "@/components/dashboard/filter-link";
import { PageIntro } from "@/components/dashboard/page-intro";

export const metadata: Metadata = { title: "RSVP | Invits" };

export default async function RsvpPage({
  params,
  searchParams,
}: PageProps<"/dashboard/invitations/[id]/rsvp">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const filter = isRsvpFilter(query.tampil) ? query.tampil : "semua";
  const page = Math.min(
    Math.max(1, Math.floor(Number(query.halaman)) || 1),
    999,
  );

  const [invitation, totals, list, demoThemeId] = await Promise.all([
    getMyInvitation(id),
    withMyInvitation(id, () => getRsvpTotals([id])),
    getMyRsvps(id, filter, page),
    getDemoThemeId(id),
  ]);
  if (!invitation || !totals || !list || demoThemeId) notFound();

  const total = totals.get(invitation.id);
  if (!total) {
    return (
      <div className="max-w-2xl">
        <PageIntro title="RSVP dan ucapan" />
        <div className={`${cardClass} mt-6`}>
          <h2 className={cardTitleClass}>Belum ada jawaban</h2>
          <p className="mt-2 text-invits-redup">
            {invitation.status === "draft"
              ? "Tamu bisa mengirim jawaban setelah undangan terbit."
              : "Jawaban dan ucapan tamu akan muncul di sini."}
          </p>
        </div>
      </div>
    );
  }

  const base = `/dashboard/invitations/${id}/rsvp`;
  const link = (nextFilter: RsvpFilter, nextPage = 1) => {
    const next = new URLSearchParams();
    if (nextFilter !== "semua") next.set("tampil", nextFilter);
    if (nextPage > 1) next.set("halaman", String(nextPage));
    return next.size > 0 ? `${base}?${next}` : base;
  };
  const lastPage = Math.ceil(list.total / RSVPS_PER_PAGE);

  return (
    <div className="max-w-2xl space-y-5">
      <PageIntro title="RSVP dan ucapan" />
      <section className={cardClass}>
        <p className={cardTitleClass}>{total.hadir.people} orang akan datang</p>
        <dl className="mt-3 divide-y divide-invits-garis border-t border-invits-garis">
          <TotalRow label="Hadir" {...total.hadir} />
          <TotalRow label="Ragu" {...total.ragu} />
          <TotalRow label="Tidak hadir" {...total["tidak-hadir"]} />
        </dl>
        <div className="mt-2">
          <ExcelLink href={`${base}/unduh`} />
        </div>
      </section>

      <section className={cardClass}>
        <h2 className={cardTitleClass}>Jawaban dan ucapan</h2>
        <nav aria-label="Saring jawaban" className="mt-3">
          <ul className="flex flex-wrap gap-2">
            {Object.entries(rsvpFilters).map(([key, label]) => (
              <li key={key}>
                <FilterLink
                  href={link(key as RsvpFilter)}
                  isCurrent={key === filter}
                  keepScroll
                >
                  {label}
                </FilterLink>
              </li>
            ))}
          </ul>
        </nav>

        {list.rows.length > 0 ? (
          <ul className="mt-4 divide-y divide-invits-garis border-t border-invits-garis">
            {list.rows.map((row) => (
              <Answer key={row.id} row={row} />
            ))}
          </ul>
        ) : (
          <p className="mt-3">Tidak ada jawaban di bagian ini.</p>
        )}

        {(page > 1 || page < lastPage) && (
          <nav
            aria-label="Halaman jawaban"
            className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            {page > 1 && (
              <FilterLink href={link(filter, page - 1)}>Lebih baru</FilterLink>
            )}
            {lastPage > 0 && (
              <span>
                Halaman {page} dari {lastPage}
              </span>
            )}
            {page < lastPage && (
              <FilterLink href={link(filter, page + 1)}>Lebih lama</FilterLink>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}

function TotalRow({
  label,
  answers,
  people,
}: {
  label: string;
  answers: number;
  people: number;
}) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt>{label}</dt>
      <dd className="text-right">
        {answers} jawaban{people > 0 && `, ${people} orang`}
      </dd>
    </div>
  );
}

function Answer({ row }: { row: RsvpRow }) {
  const name = parseGuestName(row.name) ?? "Tamu";
  return (
    <li className="py-4">
      <p className="wrap-anywhere">
        <strong>{name}</strong>
      </p>
      <p className="text-sm text-invits-redup">
        {rsvpFilters[row.attendance]}
        {row.guest_count > 0 && `, ${row.guest_count} orang`} ·{" "}
        {formatDateTime(row.created_at, "Asia/Jakarta")}
      </p>
      {row.message && (
        <p className="mt-2 whitespace-pre-line wrap-anywhere">{row.message}</p>
      )}
      {!row.is_visible && (
        <p className="mt-2 text-sm font-semibold">
          Ucapan disembunyikan dari tamu
        </p>
      )}
      <RsvpControls
        id={row.id}
        name={name}
        hasMessage={row.message !== ""}
        isVisible={row.is_visible}
      />
    </li>
  );
}
