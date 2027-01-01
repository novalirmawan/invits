import { TheGoldenReel } from "@/themes/the-golden-reel";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(
  props: PageProps<"/tamu/the-golden-reel/[slug]">,
) {
  return (
    <GuestPage
      themeId="the-golden-reel"
      Theme={TheGoldenReel}
      {...props}
    />
  );
}
