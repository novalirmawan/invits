import { Plus } from "lucide-react";
import { faqs } from "@/data/landing";
import { container } from "./styles";

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="judul-faq"
      className="scroll-mt-18 bg-white py-16 lg:py-24"
    >
      <div className={`${container} grid gap-8 lg:grid-cols-[1fr_1.8fr] lg:gap-16`}>
        <div>
          <h2
            id="judul-faq"
            className="font-invits-serif text-4xl leading-[1.05] font-semibold text-balance text-invits-cokelat-tua sm:text-5xl"
          >
            Pertanyaan yang Sering Diajukan
          </h2>
        </div>
        <div className="animasi-muncul border-t border-invits-garis">
          {faqs.map(({ question, answer }) => (
            // Nama yang sama membuat hanya satu jawaban terbuka.
            <details
              key={question}
              name="faq"
              className="group border-b border-invits-garis"
            >
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <Plus
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-6 shrink-0 text-invits-emas transition-transform group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <p className="max-w-2xl pr-10 pb-6 text-pretty text-invits-redup">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
