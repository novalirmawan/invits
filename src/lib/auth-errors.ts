import type { AuthError } from "@supabase/supabase-js";

const messages: Record<string, string> = {
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed:
    "Email belum dikonfirmasi. Buka link yang kami kirim ke email Anda, termasuk di folder spam.",
  user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
  email_exists: "Email ini sudah terdaftar. Silakan masuk.",
  weak_password: "Password terlalu mudah ditebak. Coba yang lebih panjang.",
  same_password: "Password baru harus berbeda dari yang lama.",
  email_address_invalid: "Alamat email ini tidak bisa dipakai.",
  // Email bawaan Supabase hanya untuk anggota tim, sampai SMTP dipasang.
  email_address_not_authorized:
    "Pendaftaran belum dibuka untuk umum. Silakan coba lagi nanti.",
  signup_disabled: "Pendaftaran sedang ditutup.",
  over_email_send_rate_limit:
    "Terlalu banyak email diminta. Tunggu beberapa menit, lalu coba lagi. Paling lama sekitar satu jam.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu beberapa menit.",
  user_banned: "Akun ini dinonaktifkan.",
};

export function authErrorMessage(error: AuthError): string {
  const message = messages[error.code ?? ""];
  if (message) return message;
  console.error("Kesalahan akun:", error.code, error.status, error.message);
  return "Ada gangguan. Silakan coba lagi sebentar lagi.";
}
