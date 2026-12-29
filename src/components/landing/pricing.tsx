import { Check } from "lucide-react";
import Link from "next/link";
import { type Plan, plans } from "@/data/landing";
import { currentPrice } from "@/data/price";
import { SectionHeading } from "./section-heading";
import { container, solidButton } from "./styles";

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
          title="Satu Harga untuk Satu Undangan"
          description="Coba gratis 3 hari, lalu aktifkan undanganmu saat sudah cocok."
        />
        <ul className="mx-auto mt-10 grid max-w-md gap-6 lg:max-w-none lg:grid-cols-3 lg:items-start">
          {plans.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function PricingCard({ plan }: { plan: Plan }) {
  const { name, description, features, isAvailable } = plan;
  return (
    <li
      className={`animasi-muncul relative rounded-3xl p-7 sm:p-8 ${
        isAvailable
          ? "border-2 border-invits-emas bg-invits-gading shadow-[0_1.5rem_3rem_-1.5rem_rgb(66_42_31/0.4)]"
          : "border border-invits-garis"
      }`}
    >
      {isAvailable && (
        <p className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-invits-cokelat-tua px-4 py-1 text-sm font-medium text-invits-champagne">
          Tersedia sekarang
        </p>
      )}
      <h3 className="font-invits-serif text-3xl font-semibold text-invits-cokelat-tua">
        {name}
      </h3>
      <p className="mt-1 text-invits-redup">{description}</p>
      {isAvailable && (
        <p className="mt-5 text-invits-cokelat-tua">
          <span className="flex items-start">
            <span className="mt-1 mr-1 text-lg font-medium">Rp</span>
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              {currentPrice.amount.toLocaleString("id-ID")}
            </span>
          </span>
          <span className="mt-1.5 block font-medium">
            per undangan, aktif {currentPrice.months} bulan
          </span>
        </p>
      )}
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
        {isAvailable ? (
          <Link href="/undangan/baru" className={`${solidButton} w-full`}>
            Coba Gratis 3 Hari
          </Link>
        ) : (
          <p className="flex min-h-12 items-center justify-center rounded-full bg-invits-garis font-medium">
            Segera hadir
          </p>
        )}
      </div>
    </li>
  );
}
