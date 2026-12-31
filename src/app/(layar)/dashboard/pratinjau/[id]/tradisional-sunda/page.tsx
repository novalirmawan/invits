import { TradisionalSunda } from "@/themes/tradisional-sunda";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/tradisional-sunda">,
) {
  return (
    <PreviewPage
      themeId="tradisional-sunda"
      Theme={TradisionalSunda}
      {...props}
    />
  );
}
