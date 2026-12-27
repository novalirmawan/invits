import { LayoutTemplate, Share2, SquarePen } from "lucide-react";
import { FlowerBranch } from "./flower-branch";
import { LaptopMockup } from "./laptop-mockup";
import { SectionHeading } from "./section-heading";
import { container } from "./styles";

const steps = [
  {
    icon: LayoutTemplate,
    title: "Pilih Desain",
    text: "Temukan tema undangan sesuai selera dan konsep acaramu.",
  },
  {
    icon: SquarePen,
    title: "Isi Informasi",
    text: "Masukkan nama, tanggal, lokasi, foto, dan informasi acara lainnya.",
  },
  {
    icon: Share2,
    title: "Bagikan Undangan",
    text: "Undangan siap dibagikan melalui WhatsApp dan media sosial.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="cara"
      aria-labelledby="judul-cara"
      className="scroll-mt-18 overflow-clip py-16 lg:py-24"
    >
      <div className={container}>
        <SectionHeading
          id="judul-cara"
          title="Mudah Dibuat, Indah Dibagikan"
          description="Hanya 3 langkah sederhana, undangan digitalmu siap dibagikan."
        />
        <div className="mt-12 grid items-center gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <ol className="space-y-4">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li
                key={title}
                className="animasi-muncul flex gap-5 rounded-2xl border border-invits-garis bg-white p-5 sm:p-6"
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.4}
                  className="mt-1 size-9 shrink-0 text-invits-emas"
                />
                <div>
                  <h3 className="text-lg font-semibold">
                    <span className="mr-2.5 font-invits-serif text-2xl leading-none text-invits-emas lining-nums">
                      0{index + 1}
                    </span>
                    {title}
                  </h3>
                  <p className="mt-1 text-pretty text-invits-redup">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="animasi-muncul relative mx-auto w-full max-w-2xl">
            <FlowerBranch className="-right-[18%] bottom-[12%] w-[58%] -rotate-60" />
            <LaptopMockup />
          </div>
        </div>
      </div>
    </section>
  );
}
