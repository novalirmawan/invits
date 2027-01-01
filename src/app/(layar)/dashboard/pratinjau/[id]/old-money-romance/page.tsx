import { OldMoneyRomance } from "@/themes/old-money-romance";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/old-money-romance">,
) {
  return (
    <PreviewPage
      themeId="old-money-romance"
      Theme={OldMoneyRomance}
      {...props}
    />
  );
}
