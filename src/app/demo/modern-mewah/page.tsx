import { ModernMewah } from "@/themes/modern-mewah";
import { DemoPage, demoMetadata } from "../demo-page";

const name = "Modern Mewah";

export const metadata = demoMetadata(name);

export default function Page({
  searchParams,
}: PageProps<"/demo/modern-mewah">) {
  return (
    <DemoPage
      Theme={ModernMewah}
      slug="modern-mewah"
      name={name}
      searchParams={searchParams}
    />
  );
}
