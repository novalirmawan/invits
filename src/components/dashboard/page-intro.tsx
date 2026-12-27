type Props = { title: string; children?: React.ReactNode };

/** Judul dan penjelasan singkat di atas setiap halaman edit. */
export function PageIntro({ title, children }: Props) {
  return (
    <header className="mt-7 max-w-2xl lg:mt-5">
      <h2 className="font-invits-serif text-3xl leading-tight font-semibold text-invits-cokelat-tua">
        {title}
      </h2>
      {children && <p className="mt-1.5 text-invits-redup">{children}</p>}
    </header>
  );
}
