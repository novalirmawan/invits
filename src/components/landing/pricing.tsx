import { Check } from "lucide-react";
import Link from "next/link";
import { arePricesExamples, type Plan, plans } from "@/data/landing";
import { SectionHeading } from "./section-heading";
import { container, outlineButton, solidButton } from "./styles";

export function Pricing() {
  return (
    <section
      id="harga"
      aria-labelledby="judul-harga"
      className="scroll-mt-18 bg-white py-16 lg:py-24"
    >
      <div className={container}>
        <SectionHeading
          id="judul-harga"
          title="Pilih Paket yang Sesuai dengan Kebutuhanmu"
          description="Mulai dari kebutuhan sederhana hingga undangan eksklusif dengan fitur lengkap."
        />
        {arePricesExamples && (
          <p className="mx-auto mt-6 max-w-xl rounded-2xl border border-invits-champagne bg-invits-gading px-5 py-3 text-center text-pretty">
            Harga contoh, belum berlaku. Saat ini semua fitur yang tersedia bisa
            dicoba gratis 3 hari.
          </p>
        )}
        <ul className="mx-auto mt-10 grid max-w-md gap-6 lg:max-w-none lg:grid-cols-3 lg:items-center">
          {plans.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function PricingCard({ plan }: { plan: Plan }) {
  const { name, description, price, features, isRecommended, isSoon } = plan;
  return (
    <li
      className={`animasi-muncul relative rounded-3xl p-7 sm:p-8 ${
        isRecommended
          ? "border-2 border-invits-emas bg-invits-gading shadow-[0_1.5rem_3rem_-1.5rem_rgb(66_42_31/0.4)] lg:py-12"
          : "border border-invits-garis"
      }`}
    >
      {isRecommended && (
        <p className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-invits-cokelat-tua px-4 py-1 text-sm font-medium text-invits-champagne">
          Rekomendasi
        </p>
      )}
      <h3 className="font-invits-serif text-3xl font-semibold text-invits-cokelat-tua">
        {name}
      </h3>
      <p className="mt-1 text-invits-redup">{description}</p>
      <p className="mt-5 flex items-start text-invits-cokelat-tua">
        <span className="mt-1 mr-1 text-lg font-medium">Rp</span>
        <span className="text-5xl font-semibold tracking-tight tabular-nums">
          {price.toLocaleString("id-ID")}
        </span>
      </p>
      <ul className="mt-6 space-y-3 border-t border-invits-garis pt-6">
        {features.map((feature) => (
          <li key={feature} className="flex gap-3">
            <Check
              aria-hidden
              strokeWidth={2}
              className="mt-0.5 size-5 shrink-0 text-invits-emas"
            />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        {isSoon ? (
          <p className="flex min-h-12 items-center justify-center rounded-full bg-invits-garis font-medium">
            Segera hadir
          </p>
        ) : (
          <Link
            href="/register"
            className={`${isRecommended ? solidButton : outlineButton} w-full`}
          >
            Coba Gratis 3 Hari
            <span className="sr-only">, paket {name}</span>
          </Link>
        )}
      </div>
    </li>
  );
}
