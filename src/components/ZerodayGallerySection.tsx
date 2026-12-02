"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Users, MapPin, Terminal, X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

interface ZerodayPhoto {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

const ZERODAY_PHOTOS: ZerodayPhoto[] = [
  {
    src: "/zeroday/zeroday-display.jpg",
    alt: "ZER0-DAY Custom LED Terminal Display",
    caption: "ZER0-DAY Inaugural Edition",
    objectPosition: "object-center",
  },
  {
    src: "/zeroday/zeroday-winner.jpg",
    alt: "ZER0-DAY Winning Team holding LKR 60,000 prize board",
    caption: "ZER0-DAY Champions",
    objectPosition: "object-top",
  },
  {
    src: "/zeroday/zeroday-crew.jpg",
    alt: "ZER0-DAY Organizing Crew in front of backdrop",
    caption: "Organizing Crew",
    objectPosition: "object-top",
  },
  {
    src: "/zeroday/zeroday-lab.jpg",
    alt: "SLTC Student Challenge Authors and Technical Operations Team",
    caption: "Challenge Authors & Ops Team",
    objectPosition: "object-center",
  },
  {
    src: "/zeroday/zeroday-finale-1.jpg",
    alt: "ZER0-DAY Organizers and Faculty at TRACE City Grand Finale",
    caption: "Grand Finale at TRACE City",
    objectPosition: "object-top",
  },
  {
    src: "/zeroday/zeroday-finale-2.jpg",
    alt: "ZER0-DAY Team Group Photo at TRACE City",
    caption: "ZER0-DAY Team – February 2026",
    objectPosition: "object-top",
  },
];

export default function ZerodayGallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % ZERODAY_PHOTOS.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + ZERODAY_PHOTOS.length) % ZERODAY_PHOTOS.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex]);

  return (
    <section className="mt-20 pt-16 border-t border-white/10">
      <div className="rounded-2xl bg-[#080e1c]/90 border border-slate-800/80 p-6 sm:p-10 relative overflow-hidden">
        {/* Subtle emerald/cyan glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          {/* Section Badge & Heading */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-4 font-mono border border-emerald-500/25">
            <Trophy className="w-3.5 h-3.5" />
            <span>Flagship Event • February 2026</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight mb-6">
            ZER0-DAY – Capture The Flag Competition
          </h2>

          {/* Story Paragraphs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            <div className="lg:col-span-8 space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                ZER0-DAY is an inter-university Capture The Flag (CTF) competition organized by the ISACA Student Group of SLTC.
              </p>
              <p>
                The competition brings together university students who share an interest in cybersecurity, giving them a chance to put their skills to the test, solve challenges, and learn from one another.
              </p>
              <p>
                One thing that makes ZER0-DAY special is that the challenges are created by SLTC students themselves. From Cryptography and Digital Forensics to Web Exploitation and Machine Investigation, each challenge brings a different problem to solve.
              </p>
              <p>
                First held in February 2026, ZER0-DAY welcomed 41 teams in its inaugural edition, with 15 teams qualifying for the grand finale at TRACE City.
              </p>
            </div>

            {/* Key Event Highlights */}
            <div className="lg:col-span-4 flex flex-col justify-center gap-3.5">
              <div className="p-4 rounded-xl bg-[#050a14] border border-slate-800/90 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-lg font-bold text-white block leading-tight">41 Teams</span>
                  <span className="text-xs text-slate-400">Inaugural Edition • Feb 2026</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#050a14] border border-slate-800/90 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-lg font-bold text-white block leading-tight">15 Finalist Teams</span>
                  <span className="text-xs text-slate-400">Grand Finale at TRACE City</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#050a14] border border-slate-800/90 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-white block leading-tight">SLTC Student-Authored</span>
                  <span className="text-xs text-slate-400">Crypto • Forensics • Web • Machine Investigation</span>
                </div>
              </div>
            </div>
          </div>

          {/* Photo Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {ZERODAY_PHOTOS.map((photo, index) => (
              <motion.button
                key={photo.src}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                onClick={() => setLightboxIndex(index)}
                className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-800/90 hover:border-cyan-500/50 text-left shadow-lg cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="eager"
                  decoding="async"
                  className={`w-full h-full object-cover ${photo.objectPosition || "object-center"} transition-transform duration-500 group-hover:scale-105`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-950/75 border border-white/10 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {photo.caption}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Photo Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-xs font-mono text-slate-300">
              <span>
                {ZERODAY_PHOTOS[lightboxIndex].caption} ({lightboxIndex + 1} / {ZERODAY_PHOTOS.length})
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-400 transition-colors cursor-pointer"
                aria-label="Close photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full max-h-[78vh] flex items-center justify-center rounded-xl overflow-hidden bg-black/60 border border-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ZERODAY_PHOTOS[lightboxIndex].src}
                alt={ZERODAY_PHOTOS[lightboxIndex].alt}
                className="max-h-[76vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + ZERODAY_PHOTOS.length) % ZERODAY_PHOTOS.length)
                }
                className="absolute left-3 p-2.5 rounded-full bg-slate-950/80 border border-slate-700 text-white hover:border-cyan-400 transition-colors cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % ZERODAY_PHOTOS.length)}
                className="absolute right-3 p-2.5 rounded-full bg-slate-950/80 border border-slate-700 text-white hover:border-cyan-400 transition-colors cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
