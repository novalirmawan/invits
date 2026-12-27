import { ModernMewah } from "@/themes/modern-mewah";
import { PreviewPage, previewMetadata } from "../preview-page";

export const metadata = previewMetadata;

export default function Page(
  props: PageProps<"/dashboard/pratinjau/[id]/modern-mewah">,
) {
  return <PreviewPage themeId="modern-mewah" Theme={ModernMewah} {...props} />;
}
