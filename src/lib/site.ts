export const site = {
  name: "EDC Pocket Dump Daily",
  handle: "@edcpocketdumpdaily",
  tagline: "What came out of the pocket today.",
  tiktokUrl: "https://www.tiktok.com/@edcpocketdumpdaily",
  youtubeUrl: "https://www.youtube.com/@EDCPocketDumpDaily",
  instagramUrl: "https://www.instagram.com/edcpocketdumpdaily",
  disclosure: "As an Amazon Associate I earn from qualifying purchases.",
} as const;

export const socialLinks = [
  { id: "tiktok", label: "TikTok", href: site.tiktokUrl },
  { id: "youtube", label: "YouTube", href: site.youtubeUrl },
  { id: "instagram", label: "Instagram", href: site.instagramUrl },
] as const;

export type SocialId = (typeof socialLinks)[number]["id"];
