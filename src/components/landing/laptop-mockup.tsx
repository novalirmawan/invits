import { Logo } from "@/components/brand/logo";
import { PhoneMockup } from "./phone-mockup";
import { ReadyCover } from "./theme-cover";

const fields = [
  { label: "Nama pasangan", value: "Anindya & Raka" },
  { label: "Tanggal acara", value: "11 September 2027" },
  { label: "Lokasi acara", value: "Kebun Raya Bogor" },
];

/** Gambaran halaman edit undangan. Hanya hiasan, jadi tidak dibacakan. */
export function LaptopMockup() {
  return (
    <div aria-hidden className="@container relative">
      <div className="mx-[7%] rounded-t-[2.4cqw] bg-[#1a1715] p-[1.6cqw] pb-[2cqw]">
        <div className="flex aspect-[16/10] flex-col overflow-hidden rounded-[1cqw] bg-invits-gading">
          <div className="flex items-center justify-between border-b border-invits-garis bg-white px-[2.4cqw] py-[1.4cqw]">
            <span className="h-[4.6cqw] w-[13cqw]">
              <span className="block origin-top-left scale-[calc(100cqw/800px)]">
                <Logo isCompact />
              </span>
            </span>
            <span className="text-[1.9cqw] font-medium">Edit undangan</span>
          </div>
          <div className="grid grow grid-cols-[1fr_1.35fr] gap-[4cqw] px-[5cqw] pt-[3cqw]">
            <div className="h-[41cqw] overflow-hidden">
              <PhoneMockup>
                <ReadyCover
                  slug="minimalis-elegan"
                  name="Minimalis Elegan"
                  sizes="15rem"
                />
              </PhoneMockup>
            </div>
            <div className="space-y-[1.5cqw] text-[2cqw]">
              {fields.map(({ label, value }) => (
                <div key={label}>
                  <p className="font-medium">{label}</p>
                  <p className="mt-[0.7cqw] rounded-[1cqw] border border-invits-taupe bg-white px-[1.6cqw] py-[1cqw]">
                    {value}
                  </p>
                </div>
              ))}
              <p className="w-fit rounded-full bg-invits-cokelat px-[3cqw] py-[1.4cqw] font-medium text-white">
                Simpan Perubahan
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[2.6cqw] rounded-b-[2.6cqw] bg-linear-to-b from-stone-200 via-stone-300 to-stone-500 shadow-[0_1.5rem_2rem_-0.8rem_rgb(66_42_31/0.45)]">
        <div className="mx-auto h-[0.9cqw] w-[14%] rounded-b-[1cqw] bg-stone-400" />
      </div>
    </div>
  );
}
