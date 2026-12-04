"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import IsacaFullLogo from "./IsacaFullLogo";
import { observePublicSiteData } from "@/lib/siteDataClient";

const FacebookIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const LinkedInIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer() {
  const pathname = usePathname();
  const [footerInfo, setFooterInfo] = useState({
    tagline: "Empowering students with practical cybersecurity knowledge, technical skills, and industry standards.",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com",
    logoSrc: "/isaca_transparent.png",
  });

  useEffect(() => {
    return observePublicSiteData((data) => {
      if (data?.siteSettings || data?.theme?.logo) {
        setFooterInfo((prev) => ({
          ...prev,
          tagline: data.siteSettings?.tagline || prev.tagline,
          facebook: data.siteSettings?.socials?.facebook ?? prev.facebook,
          linkedin: data.siteSettings?.socials?.linkedin ?? prev.linkedin,
          logoSrc: data.theme?.logo?.transparentLogo || data.theme?.logo?.mainLogo || prev.logoSrc,
        }));
      }
    });
  }, []);

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="bg-[#03060d] text-slate-300 border-t border-slate-800/80 pt-14 pb-10 font-sans">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-8">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800/60 items-start">
          
          {/* Column 1: Brand Logo & Short Tagline */}
          <div className="md:col-span-5 flex flex-col items-start gap-3">
            <Link href="/" className="inline-block">
              <IsacaFullLogo src={footerInfo.logoSrc} height={48} />
            </Link>
            <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed mt-1 max-w-sm">
              {footerInfo.tagline}
            </p>
          </div>

          {/* Column 2: Quick Links (Matching Navbar) */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800/60 pb-2">
              Quick Links
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-300">
              <Link href="/" className="hover:text-cyan-400 transition-colors py-1">Home</Link>
              <Link href="/about-us" className="hover:text-cyan-400 transition-colors py-1">About Us</Link>
              <Link href="/committee" className="hover:text-cyan-400 transition-colors py-1">Committee</Link>
              <Link href="/projects" className="hover:text-cyan-400 transition-colors py-1">Projects</Link>
              <Link href="/cyber-news" className="hover:text-cyan-400 transition-colors py-1">Cyber News</Link>
              <Link href="/contact" className="hover:text-cyan-400 transition-colors py-1">Contact</Link>
            </div>
          </div>

          {/* Column 3: Social Connect */}
          <div className="md:col-span-3 flex flex-col justify-between items-start gap-4">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800/60 pb-2">
                Connect With Us
              </h4>
              <div className="flex items-center gap-2.5">
                {footerInfo.facebook && (
                  <a
                    href={footerInfo.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </a>
                )}
                {footerInfo.linkedin && (
                  <a
                    href={footerInfo.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
                    aria-label="LinkedIn"
                  >
                    <LinkedInIcon />
                  </a>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-400">
          <div>
            © 2026 ISACA Student Group. All Rights Reserved.
          </div>
          <div>
            Sri Lanka Technology Campus
          </div>
        </div>

      </div>
    </footer>
  );
}
