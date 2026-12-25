import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuestForm } from "@/components/dashboard/guest-form";
import { GuestList } from "@/components/dashboard/guest-list";
import { getMyGuests } from "@/lib/invitations";

export const metadata: Metadata = { title: "Tamu | Invits" };

const defaultGroups = ["Keluarga", "Teman", "Kantor", "Tetangga"];

export default async function GuestsPage({
  params,
}: PageProps<"/dashboard/invitations/[id]/tamu">) {
  const { id } = await params;
  const guests = await getMyGuests(id);
  if (!guests) notFound();

  const usedGroups = [
    ...new Set(guests.map(({ group }) => group).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b, "id"));
  const suggestions = [...new Set([...usedGroups, ...defaultGroups])];

  return (
    <div className="mt-6 max-w-2xl">
      <p className="text-stone-600">
        Daftar ini hanya bisa dilihat oleh Anda.
      </p>
      <GuestForm invitationId={id} groupSuggestions={suggestions} />
      <GuestList
        guests={guests}
        groups={usedGroups}
        groupSuggestions={suggestions}
      />
    </div>
  );
}
