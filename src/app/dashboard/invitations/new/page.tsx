import { redirect } from "next/navigation";

// Alamat lama. Formulirnya sekarang terbuka juga untuk yang belum masuk.
export default function OldNewInvitationPage() {
  redirect("/undangan/baru");
}
