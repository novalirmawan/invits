/**
 * Mengulang animasi [data-muncul] di dua arah gulir: yang sudah keluar layar
 * disiapkan lagi, lalu muncul kembali saat didatangi. data-dari-atas menandai
 * elemen yang masuk dari tepi atas. Mengembalikan fungsi untuk berhenti.
 */
export function replayOnScroll(root: Element): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const leaving = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        // Tidak disembunyikan saat tamu sedang mengisi formulir di dalamnya.
        if (isIntersecting || target.contains(document.activeElement)) continue;
        target.removeAttribute("data-terlihat");
      }
    },
    // Dilebihkan, supaya elemen yang bergeser saat masuk tidak dianggap keluar.
    { rootMargin: "100px 0px" },
  );
  const entering = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting || target.hasAttribute("data-terlihat")) continue;
        target.toggleAttribute("data-dari-atas", boundingClientRect.top < 0);
        target.setAttribute("data-terlihat", "");
      }
    },
    { rootMargin: "-5% 0px -10% 0px" },
  );
  for (const element of root.querySelectorAll("[data-muncul]")) {
    leaving.observe(element);
    entering.observe(element);
  }
  return () => {
    leaving.disconnect();
    entering.disconnect();
  };
}
