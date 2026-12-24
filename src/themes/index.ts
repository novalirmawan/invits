import type { ComponentType } from "react";
import { MinimalisElegan } from "./minimalis-elegan";
import { ModernMewah } from "./modern-mewah";
import type { ThemeProps } from "./types";

type Theme = { slug: string; name: string; Component: ComponentType<ThemeProps> };

// Menambah tema baru: buat komponennya, lalu daftarkan di sini.
export const themes: Theme[] = [
  {
    slug: "minimalis-elegan",
    name: "Minimalis Elegan",
    Component: MinimalisElegan,
  },
  {
    slug: "modern-mewah",
    name: "Modern Mewah",
    Component: ModernMewah,
  },
];

export function getTheme(slug: string): Theme | undefined {
  return themes.find((theme) => theme.slug === slug);
}
