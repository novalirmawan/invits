type Props = { id: string; title: string; description: string };

export function SectionHeading({ id, title, description }: Props) {
  return (
    <div className="animasi-muncul mx-auto max-w-2xl text-center">
      <h2
        id={id}
        className="font-invits-serif text-4xl leading-[1.05] font-semibold text-balance text-invits-cokelat-tua sm:text-5xl"
      >
        {title}
      </h2>
      <svg
        aria-hidden
        viewBox="0 0 160 16"
        className="mx-auto mt-4 h-4 text-invits-emas"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M0 9h62M98 9h62M80 14C75 10 75 5 80 1c5 4 5 9 0 13ZM78 13c-6 1-10-2-11-7 5 0 9 2 11 7ZM82 13c6 1 10-2 11-7-5 0-9 2-11 7Z" />
      </svg>
      <p className="mt-4 text-pretty text-invits-redup sm:text-lg">
        {description}
      </p>
    </div>
  );
}
