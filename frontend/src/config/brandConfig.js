// Central brand configuration so logo, name, and navigation items are never hardcoded in components.
export const BRAND_CONFIG = {
  brandName: "RoomSplits.",
  // Replace logoUrl with your custom RoomSplits logo path (e.g. "/logo.png") when ready
  logoUrl: "/transparent%20logo.png",
  logoAlt: "RoomSplits Logo",
  footerTitle: "ROOMSPLITS · FIND YOUR NEXT STAY",
  footerSubtitle: "Verified PGs and hostels across India",
  publicLinks: [
    { label: "Explore", to: "/" },
    { label: "List Property", to: "/owner/dashboard" },
  ],
  footerLinks: [
    { label: "Privacy", to: "/privacy-policy" },
    { label: "Terms", to: "/terms" },
    { label: "Contact", to: "/contact" },
  ],
  socialLinks: [
    { label: "Instagram", href: "https://www.instagram.com/roomsplits" },
    { label: "X", href: "https://x.com/roomsplits_in" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/roomsplits/home" },
  ],
};
