import { FilterLink } from "@/components/dashboard/filter-link";
import { ADMIN_PAGE_SIZE } from "@/lib/admin";

type Props = { page: number; total: number; href: (page: number) => string };

export function Pagination({ page, total, href }: Props) {
  const lastPage = Math.ceil(total / ADMIN_PAGE_SIZE);
  if (lastPage < 2) return null;
  return (
    <nav
      aria-label="Halaman daftar"
      className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      {page > 1 && <FilterLink href={href(page - 1)}>Lebih baru</FilterLink>}
      <span>
        Halaman {page} dari {lastPage}
      </span>
      {page < lastPage && (
        <FilterLink href={href(page + 1)}>Lebih lama</FilterLink>
      )}
    </nav>
  );
}
