import Image from "next/image";
import { type Testimonial, testimonials } from "@/data/landing";
import { Carousel } from "./carousel";
import { SectionHeading } from "./section-heading";
import { container } from "./styles";

export function Testimonials() {
  return (
    <section
      id="testimoni"
      aria-labelledby="judul-testimoni"
      className="scroll-mt-18 overflow-clip py-16 lg:py-24"
    >
      <div className={container}>
        <SectionHeading
          id="judul-testimoni"
          title="Cerita Indah dari Mereka"
          description={
            testimonials.some(({ isExample }) => isExample)
              ? "Yang berlabel Contoh akan diganti dengan cerita pelanggan asli."
              : "Pengalaman pasangan yang sudah memakai Invits."
          }
        />
        <div className="animasi-muncul mt-10">
          <Carousel label="Testimoni">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.name} {...testimonial} />
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  name,
  text,
  theme,
  photo,
  photoPosition,
  isExample,
}: Testimonial) {
  return (
    <li className="relative w-[82vw] max-w-sm shrink-0 snap-start overflow-hidden rounded-3xl border border-invits-garis bg-white lg:w-[calc((100%-2rem)/3)] lg:max-w-none">
      <figure className="flex h-full flex-col">
        <div className="relative aspect-[16/10]">
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 64rem) 22rem, 82vw"
            style={{ objectPosition: photoPosition }}
            className="object-cover"
          />
          {isExample && (
            <p className="absolute top-3 left-3 rounded-full bg-invits-cokelat-tua px-3 py-0.5 text-sm font-medium text-white">
              Contoh
            </p>
          )}
        </div>
        <blockquote className="grow px-6 pt-5 text-pretty">“{text}”</blockquote>
        <figcaption className="px-6 pt-4 pb-6">
          <span className="block font-semibold">{name}</span>
          {theme && (
            <span className="text-sm text-invits-redup">Tema {theme}</span>
          )}
        </figcaption>
      </figure>
    </li>
  );
}
