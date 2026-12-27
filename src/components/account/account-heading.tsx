type Props = { title: string; children?: string };

export function AccountHeading({ title, children }: Props) {
  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-none font-semibold text-invits-cokelat-tua">
        {title}
      </h1>
      {children && <p className="mt-2.5 text-balance text-invits-redup">{children}</p>}
    </>
  );
}
