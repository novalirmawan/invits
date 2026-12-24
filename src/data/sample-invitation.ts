import type { Invitation } from "@/types/invitation";

// Data karangan untuk halaman demo. Bukan data pelanggan atau tamu asli.
export const sampleInvitation: Invitation = {
  eventType: "wedding",
  bride: {
    fullName: "Anindya Larasati",
    nickname: "Anindya",
    parentsLabel: "Putri pertama dari",
    parents: "Bapak Hendra Wibowo & Ibu Ratna Dewi",
    photoUrl: "/demo/mempelai-wanita.svg",
    instagram: "contoh.anindya.invits",
  },
  groom: {
    fullName: "Raka Pradipta",
    nickname: "Raka",
    parentsLabel: "Putra kedua dari",
    parents: "Bapak Surya Pradipta & Ibu Maya Lestari",
    photoUrl: "/demo/mempelai-pria.svg",
    instagram: "contoh.raka.invits",
  },
  openingText:
    "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan memberi doa restu di hari pernikahan kami.",
  closingText:
    "Kehadiran dan doa restu Anda adalah hadiah yang sangat berarti bagi kami dan keluarga.",
  mainEventId: "akad",
  events: [
    {
      id: "akad",
      name: "Akad Nikah",
      startsAt: "2027-09-11T09:00:00+07:00",
      endsAt: "2027-09-11T10:30:00+07:00",
      timeZone: "Asia/Jakarta",
      venue: "Kebun Raya Bogor",
      address: "Jl. Ir. H. Juanda No. 13, Bogor, Jawa Barat",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor",
    },
    {
      id: "resepsi",
      name: "Resepsi",
      startsAt: "2027-09-11T11:00:00+07:00",
      timeZone: "Asia/Jakarta",
      venue: "Kebun Raya Bogor",
      address: "Jl. Ir. H. Juanda No. 13, Bogor, Jawa Barat",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor",
    },
  ],
};
