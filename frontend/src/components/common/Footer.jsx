import { Link } from "react-router-dom";
import { BRAND_CONFIG } from "../../config/brandConfig";

function SocialIcon({ label }) {
  if (label === "Instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (label === "X") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (label === "LinkedIn") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
      </svg>
    );
  }
  return null;
}

export default function Footer({
  brandName = BRAND_CONFIG.brandName,
  footerTitle = BRAND_CONFIG.footerTitle,
  footerSubtitle = BRAND_CONFIG.footerSubtitle,
  links = BRAND_CONFIG.footerLinks,
  publicLinks = BRAND_CONFIG.publicLinks,
  socialLinks = BRAND_CONFIG.socialLinks,
}) {
  return (
    <footer className="border-t border-[#590907]/15 bg-[#E8D2B5] text-[#2B1D1B]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-2.5 lg:col-span-5">
            <Link
              to="/"
              className="inline-block text-2xl font-extrabold tracking-tight text-[#590907]"
            >
              {brandName}
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#4A2B29]">
              {footerSubtitle}. Transparent rent, zero brokerage, and verified
              PGs &amp; hostels built for students and working professionals.
            </p>
          </div>

          {/* Navigation Links Column */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-[#590907] uppercase">
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-[#2B1D1B]">
              {[...publicLinks, ...links].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition hover:text-[#590907] hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links Column */}
          <div className="space-y-3 lg:col-span-4">
            <h3 className="text-sm font-bold tracking-wide text-[#590907] uppercase">
              Connect With Us
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#590907]/15 bg-[#FAF7F2] px-4 py-2.5 text-sm font-semibold text-[#590907] shadow-xs transition hover:-translate-y-0.5 hover:bg-[#590907] hover:text-white"
                >
                  <SocialIcon label={item.label} />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#590907]/15 pt-5 text-sm text-[#4A2B29] sm:flex-row">
          <p className="font-semibold tracking-wide uppercase">{footerTitle}</p>
          <p className="text-xs sm:text-sm">
            &copy; {new Date().getFullYear()} {brandName} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
