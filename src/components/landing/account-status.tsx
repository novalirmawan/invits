"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { type AccountStatus, visitorStatus } from "@/lib/account-status";

const StatusContext = createContext(visitorStatus);

export const useAccountStatus = () => useContext(StatusContext);

/** Semua orang dianggap pengunjung baru sampai status akunnya diketahui. */
export function AccountStatusProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState(visitorStatus);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/auth/status", {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const next: AccountStatus = await response.json();
        setStatus(next);
      } catch {
        // Tombol untuk pengunjung baru tetap bisa dipakai.
      }
    }
    load();
    // Tombol kembali bisa menampilkan halaman yang dibuka sebelum masuk.
    const handleShow = (event: PageTransitionEvent) => {
      if (event.persisted) load();
    };
    window.addEventListener("pageshow", handleShow);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", handleShow);
    };
  }, []);

  return <StatusContext value={status}>{children}</StatusContext>;
}
