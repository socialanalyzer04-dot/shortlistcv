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
    handle: "Add WhatsApp Number",
    href: "https://wa.me/YOUR_WHATSAPP_NUMBER",
    primary: true,
  },
  {
    id: "telegram",
    label: "Telegram",
    handle: "@your_telegram_id",
    href: "https://t.me/YOUR_TELEGRAM_USERNAME",
    primary: true,
  },
  {
    id: "gmail",
    label: "Gmail",
    handle: "support@shortlst.cv",
    href: "mailto:YOUR_SUPPORT_EMAIL@gmail.com?subject=ShortlistCV%20Support",
    primary: true,
  },
  {
    id: "twitter",
    label: "X (Twitter)",
    handle: "@your_twitter_handle",
    href: "https://x.com/YOUR_TWITTER_HANDLE",
  },
  {
    id: "discord",
    label: "Discord",
    handle: "Global Community",
    href: "https://discord.gg/YOUR_DISCORD_INVITE",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "fb.com/yourpage",
    href: "https://facebook.com/YOUR_FACEBOOK_PAGE",
  },
];
