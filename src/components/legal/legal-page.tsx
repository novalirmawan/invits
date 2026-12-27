import { Mail, MessageCircle } from "lucide-react";
import { cardTitleClass, textLinkClass } from "@/components/form-styles";
import { contactEmail, operatorCity, operatorName } from "@/data/contact";
import type { LegalDocument } from "@/data/legal";
import { getAdminNumber } from "@/lib/admin-contact";

export function LegalPage({ document }: { document: LegalDocument }) {
  const number = getAdminNumber();
  return (
    <>
      <h1 className="font-invits-serif text-4xl leading-tight font-semibold text-balance text-invits-cokelat-tua sm:text-5xl">
        {document.title}
      </h1>
      <p className="mt-2 text-sm text-invits-redup">
        Berlaku sejak {document.updatedAt}
      </p>
      <p className="mt-5 text-lg">{document.intro}</p>

      <nav
        aria-labelledby="daftar-isi"
        className="mt-8 rounded-2xl border border-invits-garis bg-white p-5"
      >
        <h2 id="daftar-isi" className="font-semibold">
          Daftar isi
        </h2>
        <ol className="mt-1 sm:grid sm:grid-cols-2 sm:gap-x-6">
          {document.sections.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} className={textLinkClass}>
                {title}
              </a>
            </li>
          ))}
          <li>
            <a href="#kontak" className={textLinkClass}>
              Kontak
            </a>
          </li>
        </ol>
      </nav>

      {document.sections.map(({ id, title, paragraphs, items }) => (
        <section key={id} id={id} className="mt-10 scroll-mt-6 wrap-anywhere">
          <h2 className={cardTitleClass}>{title}</h2>
          {paragraphs?.map((text) => (
            <p key={text} className="mt-3">
              {text}
            </p>
          ))}
          {items && (
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-invits-emas">
              {items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section id="kontak" className="mt-10 scroll-mt-6">
        <h2 className={cardTitleClass}>Kontak</h2>
        <p className="mt-3">
          {operatorName}
          <br />
          {operatorCity}, Indonesia
        </p>
        <ul className="mt-2">
          <li>
            <a
              href={`mailto:${contactEmail}`}
              className={`${textLinkClass} gap-2`}
            >
              <Mail aria-hidden className="size-5 text-invits-emas" />
              {contactEmail}
            </a>
          </li>
          {number && (
            <li>
              <a
                href={`https://wa.me/${number}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${textLinkClass} gap-2`}
              >
                <MessageCircle
                  aria-hidden
                  className="size-5 text-invits-emas"
                />
                WhatsApp
              </a>
            </li>
          )}
        </ul>
      </section>
    </>
  );
}
