export interface SupportChannel {
  id: string;
  label: string;
  handle: string;
  href: string;
  primary?: boolean;
}

export const BRAND_EST_YEAR = "2021";

export const SUPPORT_CHANNELS: SupportChannel[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "+1 (604) 779-1236",
    href: "https://wa.me/16047791236",
    primary: true,
  },
  {
    id: "telegram",
    label: "Telegram",
    handle: "@noxvaita",
    href: "https://t.me/noxvaita",
    primary: true,
  },
  {
    id: "gmail",
    label: "Gmail",
    handle: "support@shortlst.cv",
    href: "mailto:support@shortlst.cv?subject=ShortlistCV%20Support",
    primary: true,
  },
  {
    id: "twitter",
    label: "X (Twitter)",
    handle: "@noxvaita",
    href: "https://x.com/noxvaita",
  },
  {
    id: "discord",
    label: "Discord",
    handle: "noxvaita",
    href: "https://discord.com/users/noxvaita",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "ShortlistCV",
    href: "https://www.facebook.com/share/1AEHrX8Urh/",
  },
];
