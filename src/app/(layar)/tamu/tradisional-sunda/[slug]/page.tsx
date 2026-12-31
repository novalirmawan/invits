import { TradisionalSunda } from "@/themes/tradisional-sunda";
import { GuestPage, guestMetadata } from "../../guest-page";

export const generateMetadata = guestMetadata;

export default function Page(
  props: PageProps<"/tamu/tradisional-sunda/[slug]">,
) {
  return (
    <GuestPage
      themeId="tradisional-sunda"
      Theme={TradisionalSunda}
      {...props}
    />
  );
}
