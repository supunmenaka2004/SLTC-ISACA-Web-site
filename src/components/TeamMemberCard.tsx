"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TeamMember } from "@/data/team";
import { getPhotoImageStyle } from "@/lib/photoFraming";

export default function TeamMemberCard({ member }: { member: TeamMember }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [member.image]);

  const initials = member.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full aspect-[4/5] rounded-md overflow-hidden border border-slate-700/70 hover:border-cyan-500/50 shadow-lg hover:shadow-xl hover:shadow-black/40 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 cursor-pointer bg-[#080e1c] group"
    >
      {/* Full Card Background Photo */}
      {member.image && !imgError ? (
        <div className="w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={member.image}
            src={member.image}
            alt={member.name}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            style={getPhotoImageStyle(member.photoSettings)}
            onError={() => setImgError(true)}
            className="w-full h-full"
          />
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-[#0a1426] to-[#040812] text-cyan-400 font-mono font-black text-4xl">
          <span>{initials || "IS"}</span>
        </div>
      )}

      {/* Dark Vignette Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050a14] via-[#050a14]/30 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

      {/* Cyan Accent Bar on Left Border on Hover */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Bottom Text Content Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col items-start justify-end z-10">
        {/* Role Pill Badge */}
        <span className="text-cyan-300 text-[10px] font-semibold uppercase tracking-[0.16em] mb-1.5">
          {member.role}
        </span>

        {/* Member Name */}
        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-tight group-hover:text-cyan-200 transition-colors">
          {member.name}
        </h3>
      </div>
    </motion.div>
  );
}
