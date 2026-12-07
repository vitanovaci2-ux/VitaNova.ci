import { Megaphone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export async function AnnouncementBar() {
  const settings = await getSiteSettings();
  if (!settings.announcement_active || !settings.announcement?.trim()) return null;

  return (
    <div className="bg-brand-600 text-white">
      <p className="container flex items-center justify-center gap-2 py-2 text-center text-sm font-semibold">
        <Megaphone size={16} className="shrink-0 text-brand-gold" aria-hidden="true" />
        <span>{settings.announcement}</span>
      </p>
    </div>
  );
}
