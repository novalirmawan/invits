import { TheBurgundyHeirloom } from "@/themes/the-burgundy-heirloom";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(
  props: PageProps<"/tamu/the-burgundy-heirloom/[slug]">,
) {
  return (
    <GuestPage
      themeId="the-burgundy-heirloom"
      Theme={TheBurgundyHeirloom}
      {...props}
    />
  );
}
