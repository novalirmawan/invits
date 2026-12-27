import type { Metadata } from "next";
import Link from "next/link";
import { Pagination } from "@/components/admin/pagination";
import { SearchForm } from "@/components/admin/search-form";
import { cardClass, textLinkClass } from "@/components/form-styles";
import {
  type AdminUser,
  readPage,
  requireAdmin,
  searchUsers,
} from "@/lib/admin";
import { formatDate } from "@/lib/format-date";

export const metadata: Metadata = { title: "Pengguna | Admin Invits" };

export default async function UsersPage({
  searchParams,
}: PageProps<"/admin/pengguna">) {
  const query = await searchParams;
  const input = typeof query.cari === "string" ? query.cari : "";
  const page = readPage(query.halaman);
  const [{ users, total }] = await Promise.all([
    searchUsers(input.trim().slice(0, 200), page),
    requireAdmin(),
  ]);

  const link = (nextPage: number) => {
    const next = new URLSearchParams();
    if (input) next.set("cari", input);
    if (nextPage > 1) next.set("halaman", String(nextPage));
    return next.size > 0 ? `/admin/pengguna?${next}` : "/admin/pengguna";
  };

  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-invits-cokelat-tua">
        Pengguna
      </h1>
      <SearchForm
        action="/admin/pengguna"
        label="Cari pengguna"
        placeholder="Nama atau email"
        value={input}
      />
      {users.length > 0 ? (
        <>
          <p className="mt-6 text-invits-redup">{total} pengguna</p>
          <ul className="mt-3 space-y-3">
            {users.map((user) => (
              <li
                key={user.id}
                className="rounded-3xl border border-invits-garis bg-white p-5"
              >
                <UserDetails user={user} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className={`${cardClass} mt-6`}>
          <p>Tidak ada pengguna yang cocok.</p>
          <Link href="/admin/pengguna" className={textLinkClass}>
            Tampilkan semua
          </Link>
        </div>
      )}
      <Pagination page={page} total={total} href={link} />
    </>
  );
}

function UserDetails({ user }: { user: AdminUser }) {
  const email = user.email ?? "";
  return (
    <>
      <h2 className="text-lg leading-snug font-semibold wrap-anywhere">
        {user.full_name || "Tanpa nama"}
        {user.is_admin && (
          <span className="ml-2 inline-block rounded-full bg-invits-krem px-2.5 py-0.5 align-middle text-sm font-medium">
            Admin
          </span>
        )}
      </h2>
      <p className="wrap-anywhere text-invits-redup">
        <span className="select-all">{email}</span>
      </p>
      <ul className="mt-2 text-sm">
        <li>Bergabung {formatDate(user.created_at, "Asia/Jakarta")}</li>
        <li>
          {user.has_used_trial
            ? "Uji coba sudah dipakai"
            : "Uji coba belum dipakai"}
        </li>
        {!user.is_confirmed && (
          <li className="text-red-800">Email belum dikonfirmasi</li>
        )}
      </ul>
      {user.invitation_count > 0 ? (
        <Link
          href={`/admin?cari=${encodeURIComponent(email)}`}
          className={`${textLinkClass} mt-1`}
        >
          {user.invitation_count} undangan, {user.active_count} sedang aktif
        </Link>
      ) : (
        <p className="mt-2 text-sm text-invits-redup">Belum ada undangan</p>
      )}
    </>
  );
}
