import Link from "next/link";

const linkClass =
  "-my-3 inline-block py-3 font-medium text-invits-arang underline underline-offset-4";

export function ConsentNote({ children }: { children: string }) {
  return (
    <p className="text-sm text-invits-redup">
      {children}, Anda menyetujui{" "}
      <Link href="/terms" className={linkClass}>
        Syarat & Ketentuan
      </Link>{" "}
      dan{" "}
      <Link href="/privacy" className={linkClass}>
        Kebijakan Privasi
      </Link>{" "}
      Invits.
    </p>
  );
}
