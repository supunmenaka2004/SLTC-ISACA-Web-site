"use client";

import Image from "next/image";
import Link from "next/link";
import { Flame } from "lucide-react";
import { newsData, NewsItem } from "@/data/newsData";

function TickerCard({
  news,
  priority = false,
  tabIndex,
  fullWidthOnSingle = false,
}: {
  news: NewsItem;
  priority?: boolean;
  tabIndex?: number;
  fullWidthOnSingle?: boolean;
}) {
  return (
    <Link
      href={`/cyber-news/${news.id}`}
      tabIndex={tabIndex}
      className={`group relative flex-shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0d1527] transition-all duration-300 hover:border-cyan-400/70 hover:shadow-[0_4px_24px_rgba(0,240,255,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 focus-visible:outline-offset-2 ${
        fullWidthOnSingle
          ? "w-full sm:w-[380px] h-[165px]"
          : "w-[290px] sm:w-[330px] h-[145px] sm:h-[155px]"
      }`}
    >
      {/* Background Image (slightly darkened for crisp text contrast) */}
      <Image
        src={news.image}
        alt={news.imageAlt}
        fill
        priority={priority}
        sizes={fullWidthOnSingle ? "(max-width: 640px) 100vw, 380px" : "(max-width: 640px) 290px, 330px"}
        className="object-cover brightness-[0.65] transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Strong Dark Gradient Overlay for clear typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#020611] via-[#020611]/80 to-[#020611]/25 transition-opacity duration-300 group-hover:via-[#020611]/70"
      />

      {/* Text Overlay: Lower-Left Area */}
      <div className="absolute inset-0 flex flex-col justify-end p-3.5 sm:p-4 text-left">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-cyan-300 bg-[#030712]/85 border border-cyan-500/40 rounded-xs backdrop-blur-sm">
            {news.category}
          </span>
          <span className="text-[10px] text-slate-300 font-medium drop-shadow">
            {news.publishedDate}
          </span>
        </div>

        <h3 className="text-xs sm:text-[13px] font-bold leading-snug tracking-tight text-white line-clamp-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] transition-colors duration-200 group-hover:text-cyan-200">
          {news.title}
        </h3>
      </div>
    </Link>
  );
}

export default function TrendingNewsTicker({ articles }: { articles?: NewsItem[] }) {
  const baseItems = articles && articles.length > 0 ? articles : newsData;

  if (baseItems.length === 0) return null;

  const isSingle = baseItems.length === 1;
  const repeatFactor = baseItems.length < 4 ? Math.ceil(4 / baseItems.length) : 2;
  const trackItems = isSingle ? baseItems : Array.from({ length: repeatFactor }, () => baseItems).flat();

  return (
    <section
      aria-label="Trending Cybersecurity News Ticker"
      className="mb-10 sm:mb-12 overflow-hidden"
    >
      {/* Ticker Header */}
      <div className="mb-3.5 flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-cyan-950/85 border border-cyan-500/40 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300 shadow-sm">
          <Flame className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
          <span>TRENDING NEWS</span>
        </span>
        <span className="h-px w-10 sm:w-14 bg-cyan-500/40" />
      </div>

      {isSingle ? (
        /* Static single-card layout when only 1 trending article exists (no duplicate scrolling animation) */
        <div className="w-full rounded-xl border border-white/10 bg-[#060b17]/90 p-3.5 backdrop-blur-md shadow-2xl flex">
          <TickerCard news={baseItems[0]} priority={true} fullWidthOnSingle={true} />
        </div>
      ) : (
        <>
          <style>{`
            @keyframes sweepTowardsLeft {
              0% {
                transform: translate3d(0, 0, 0);
                -webkit-transform: translate3d(0, 0, 0);
              }
              100% {
                transform: translate3d(-50%, 0, 0);
                -webkit-transform: translate3d(-50%, 0, 0);
              }
            }

            .ticker-auto-sweep-track {
              display: flex !important;
              width: max-content !important;
              animation: sweepTowardsLeft 110s linear infinite !important;
              -webkit-animation: sweepTowardsLeft 110s linear infinite !important;
              will-change: transform;
            }

            .ticker-auto-sweep-track:hover {
              animation-play-state: paused !important;
              -webkit-animation-play-state: paused !important;
            }
          `}</style>

          <div className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-[#060b17]/90 py-3.5 backdrop-blur-md shadow-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-12 sm:w-24 bg-gradient-to-r from-[#030712] via-[#030712]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-12 sm:w-24 bg-gradient-to-l from-[#030712] via-[#030712]/80 to-transparent"
            />

            <div
              className="ticker-auto-sweep-track flex"
              style={{
                animation: "sweepTowardsLeft 110s linear infinite",
                WebkitAnimation: "sweepTowardsLeft 110s linear infinite",
              }}
            >
              <div className="flex shrink-0 items-center gap-4 pr-4">
                {trackItems.map((news, index) => (
                  <TickerCard key={`track1-${news.id}-${index}`} news={news} priority={index < 4} />
                ))}
              </div>

              <div className="flex shrink-0 items-center gap-4 pr-4" aria-hidden="true">
                {trackItems.map((news, index) => (
                  <TickerCard key={`track2-${news.id}-${index}`} news={news} tabIndex={-1} />
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
