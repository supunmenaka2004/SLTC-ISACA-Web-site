"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { executiveMembers, TeamMember } from "@/data/team";
import TeamMemberCard from "./TeamMemberCard";
import WordColoredHeading from "./WordColoredHeading";
import DynamicIcon from "./DynamicIcon";
import { WordColor } from "@/server/db/schema";
import { getBodyFontStyle, getResponsiveHeadingStyle } from "@/lib/typography";
import { observePublicSiteData } from "@/lib/siteDataClient";

export default function TeamPreview() {
  const [membersList, setMembersList] = useState<TeamMember[]>(executiveMembers);
  const [teamConfig, setTeamConfig] = useState<{
    kicker: string;
    icon: string;
    title: string;
    titleSize?: number;
    words?: WordColor[];
    desc: string;
    descSize?: number;
    ctaText?: string;
  }>({
    kicker: "EXECUTIVE BOARD 2026/2027",
    icon: "Users",
    title: "Meet Our Team",
    titleSize: undefined,
    words: [
      { text: "Meet", color: "#ffffff" },
      { text: "Our", color: "#22d3ee" },
      { text: "Team", color: "#22d3ee" },
    ],
    desc: "The student leaders driving ISACA Student Group forward with innovation, ethics, and professional development.",
    descSize: undefined,
    ctaText: "VIEW FULL COMMITTEE ROSTER",
  });

  useEffect(() => {
    return observePublicSiteData((data) => {
      if (data?.team && data.team.length > 0) {
        setMembersList(data.team);
      } else if (data?.committee && data.committee.length > 0) {
        const exec = data.committee.filter((c: any) => c.category === "Executive");
        const list = exec.length > 0 ? exec : data.committee.slice(0, 7);
        setMembersList(
          list.map((c: any) => ({
            id: c.id,
            name: c.name,
            role: c.position,
            image: c.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
            photoSettings: c.photoSettings,
            description: c.bio,
            socialLinks: {
              linkedin: c.linkedin,
              github: c.github,
              instagram: c.instagram,
            },
          }))
        );
      }
      if (data?.homepage) {
        setTeamConfig({
          kicker: data.homepage.teamPreviewKicker || "EXECUTIVE BOARD 2026/2027",
          icon: data.homepage.teamPreviewIcon || "Users",
          title: data.homepage.teamPreviewTitle || "Meet Our Team",
          titleSize: data.homepage.teamPreviewTitleSize,
          words: data.homepage.teamPreviewTitleWords,
          desc: data.homepage.teamPreviewDesc || "The student leaders driving ISACA Student Group forward with innovation, ethics, and professional development.",
          descSize: data.homepage.teamPreviewDescSize,
          ctaText: data.homepage.teamPreviewCtaText || "VIEW FULL COMMITTEE ROSTER",
        });
      }
    });
  }, []);

  const topRowMembers = membersList.slice(0, 4);
  const bottomRowMembers = membersList.slice(4, 7);

  return (
    <section className="bg-[#070d19] py-20 font-sans border-b border-slate-800/40 relative overflow-hidden">
      
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        
        {/* Centered Section Header with Category Tag Badge & Gradient Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col items-center">
          
          {/* Section label */}
          <div className="inline-flex items-center gap-3 text-cyan-300/90 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] mb-5">
            <DynamicIcon name={teamConfig.icon || "Users"} className="w-3.5 h-3.5 text-cyan-400" />
            <span className="h-px w-7 bg-cyan-500/70" />
            <span>{teamConfig.kicker}</span>
          </div>

          {/* Prominent Large Heading with Word Colors */}
          <h2
            style={getResponsiveHeadingStyle(teamConfig.titleSize)}
            className="text-4xl sm:text-5xl lg:text-[52px] font-semibold tracking-[-0.045em] leading-tight"
          >
            <WordColoredHeading
              words={teamConfig.words}
              rawText={teamConfig.title}
              defaultColor="#ffffff"
              highlightColor="#22d3ee"
            />
          </h2>

          <div className="h-px w-16 bg-cyan-400/80 my-5" />

          {/* Subtitle */}
          <p
            style={getBodyFontStyle(teamConfig.descSize)}
            className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed"
          >
            {teamConfig.desc}
          </p>
        </div>

        {/* Executive Team Members Grid Layout */}
        <div className="flex flex-col gap-6 sm:gap-8">
          
          {/* Top Row: 4 Members */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
          >
            {topRowMembers.map((member) => (
              <TeamMemberCard key={member.id} member={member} />
            ))}
          </motion.div>

          {/* Bottom Row: 3 Members Perfectly Centered Underneath Top 4 */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                  delayChildren: 0.3,
                },
              },
            }}
            className="flex flex-wrap justify-center gap-6 sm:gap-8"
          >
            {bottomRowMembers.map((member) => (
              <div
                key={member.id}
                className="w-full sm:w-[calc(50%-0.875rem)] lg:w-[calc(25%-1.5rem)] flex flex-col"
              >
                <TeamMemberCard member={member} />
              </div>
            ))}
          </motion.div>

        </div>

        {/* View Full Committee CTA */}
        <div className="mt-16 text-center flex justify-center">
          <Link
            href="/committee"
            className="inline-flex items-center gap-3 border-b border-cyan-500/50 pb-2 text-cyan-200 hover:border-cyan-300 hover:text-white font-semibold text-xs sm:text-sm uppercase tracking-[0.12em] transition-colors duration-300 group"
          >
            <span>{teamConfig.ctaText || "VIEW FULL COMMITTEE ROSTER"}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5 text-cyan-400" />
          </Link>
        </div>

      </div>
    </section>
  );
}
