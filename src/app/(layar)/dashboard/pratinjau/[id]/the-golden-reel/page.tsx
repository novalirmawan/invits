import { TheGoldenReel } from "@/themes/the-golden-reel";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/the-golden-reel">,
) {
  return (
    <PreviewPage
      themeId="the-golden-reel"
      Theme={TheGoldenReel}
      {...props}
    />
  );
}
