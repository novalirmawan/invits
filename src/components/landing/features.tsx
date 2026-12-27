import {
  CalendarDays,
  Gift,
  Images,
  MapPin,
  Smartphone,
  UsersRound,
} from "lucide-react";
import { FlowerBranch } from "./flower-branch";
import { container } from "./styles";

const features = [
  {
    icon: Smartphone,
    title: "Responsive Design",
    text: "Tampilan optimal di smartphone maupun desktop.",
  },
  {
    icon: CalendarDays,
    title: "Countdown Event",
    text: "Hitung mundur menuju hari istimewa.",
  },
  {
    icon: MapPin,
    title: "Google Maps",
    text: "Memudahkan tamu menemukan lokasi acara.",
  },
  {
    icon: UsersRound,
    title: "RSVP Online",
    text: "Konfirmasi kehadiran secara praktis.",
  },
  {
    icon: Gift,
    title: "Wedding Gift",
    text: "Informasi rekening dan hadiah digital.",
  },
  {
    icon: Images,
    title: "Photo Gallery",
    text: "Bagikan momen indah melalui galeri foto.",
  },
];

export function Features() {
  return (
    <section
      id="fitur"
      aria-labelledby="judul-fitur"
      className="scroll-mt-18 bg-white pb-16 lg:pb-24"
    >
      <div className={container}>
        <div className="animasi-muncul relative overflow-hidden rounded-3xl bg-linear-to-br from-[#f3ece2] to-[#eae0d3] px-5 py-10 sm:p-10 lg:grid lg:grid-cols-[1fr_2.2fr] lg:items-center lg:gap-12 lg:p-14">
          <FlowerBranch className="-top-3 -right-36 w-80 rotate-12 opacity-90 sm:-right-24 lg:-bottom-6 lg:-left-28 lg:top-auto lg:right-auto lg:w-96 lg:-rotate-12" />
          <div className="relative max-w-sm pt-14 sm:pt-0 lg:-mt-24">
            <h2
              id="judul-fitur"
              className="font-invits-serif text-4xl leading-[1.05] font-semibold text-balance text-invits-cokelat-tua sm:text-5xl"
            >
              Lebih dari Sekadar Undangan Digital
            </h2>
            <p className="mt-4 text-pretty sm:text-lg">
              Berbagai fitur lengkap untuk membuat momen spesialmu semakin
              berkesan.
            </p>
          </div>
          <ul className="relative mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-0 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-2xl border border-white bg-white/80 p-4 sm:p-6"
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.4}
                  className="size-8 text-invits-emas"
                />
                <h3 className="mt-4 leading-snug font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-pretty text-invits-redup">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
