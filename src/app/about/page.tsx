"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { observePublicSiteData } from "@/lib/siteDataClient";
import { BookOpen, Lightbulb, Shield, Users, Target, Eye } from "lucide-react";
import ZerodayGallerySection from "@/components/ZerodayGallerySection";

const VALUE_ICONS = [BookOpen, Lightbulb, Shield, Users];

export default function AboutPage() {
  const [content, setContent] = useState({
    title: "About Us – ISACA Student Group of SLTC",
    subtitle: "Connecting Classroom Learning with Real-World Industry Practices",
    mainIntro:
      "The ISACA Student Group of SLTC is a student-led community established in July 2025, bringing together undergraduates interested in cybersecurity, IT governance, risk management, and information systems auditing.",
    secondaryIntro:
      "Affiliated with the ISACA Sri Lanka Chapter, we aim to help students connect what they learn in the classroom with real-world industry practices. Through workshops, CTF competitions such as ZER0-DAY, industry talks, and networking opportunities, we encourage students to explore new areas, develop practical skills, and learn from industry professionals.",
    closingIntro:
      "Whether you're interested in ethical hacking, information security, or IT governance, our community provides a space to learn, share ideas, collaborate, and grow together.",
    affiliationTitle: "Chapter Affiliation & Focus",
    affiliationPoints: [
      "Affiliated with the ISACA Sri Lanka Chapter",
      "Student-led community established in July 2025",
      "Focused on Cybersecurity, IT Governance, Risk & IS Auditing",
      "Workshops, ZER0-DAY CTF competitions & industry talks",
    ],
    mission: "To create a community where students can explore, learn, and grow in the fields of cybersecurity, IT governance, risk management, and information systems auditing. We aim to bridge the gap between academic knowledge and industry practices by providing hands-on experiences, learning opportunities, and connections with industry professionals.",
    vision: "To become a leading student community that inspires the next generation of technology and cybersecurity professionals, empowering them with the knowledge, skills, and confidence to shape a safer, more secure, and trustworthy digital future.",
    values: [
      {
        title: "Knowledge",
        description: "Fostering continuous learning, practical technical mastery, and academic research in information security.",
      },
      {
        title: "Innovation",
        description: "Encouraging students to build, experiment, and solve real-world technology challenges through creative engineering.",
      },
      {
        title: "Responsibility",
        description: "Promoting ethical practices, digital safety awareness, data privacy, and responsible disclosure standards.",
      },
      {
        title: "Collaboration",
        description: "Building an inclusive community that connects students, faculty mentors, and industry experts.",
      },
    ],
  });

  useEffect(() => {
    return observePublicSiteData((data) => {
      if (data?.aboutContent) {
        setContent((prev) => ({
          title: data.aboutContent.title || prev.title,
          subtitle: data.aboutContent.subtitle || prev.subtitle,
          mainIntro: data.aboutContent.mainIntro || prev.mainIntro,
          secondaryIntro: data.aboutContent.secondaryIntro || prev.secondaryIntro,
          closingIntro: data.aboutContent.closingIntro ?? prev.closingIntro,
          affiliationTitle: data.aboutContent.affiliationTitle || prev.affiliationTitle,
          affiliationPoints: data.aboutContent.affiliationPoints && data.aboutContent.affiliationPoints.length > 0
            ? data.aboutContent.affiliationPoints
            : prev.affiliationPoints,
          mission: data.aboutContent.mission || prev.mission,
          vision: data.aboutContent.vision || prev.vision,
          values: data.aboutContent.values && data.aboutContent.values.length > 0
            ? data.aboutContent.values
            : prev.values,
        }));
      }
    });
  }, []);

  return (
    <div className="pt-32 pb-24 font-sans bg-[#070d19] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="mb-16 pb-8 border-b border-white/10">
          <div className="inline-block px-3 py-1 rounded bg-cyan-500/10 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3 font-mono border border-cyan-500/20">
            About Us
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            {content.title}
          </h1>
        </div>

        {/* Section 1: About ISACA Description & Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl font-bold text-white">
              {content.subtitle}
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              {content.mainIntro}
            </p>
            {content.secondaryIntro && (
              <p className="text-slate-300 text-base leading-relaxed">
                {content.secondaryIntro}
              </p>
            )}
            {content.closingIntro && (
              <p className="text-slate-300 text-base leading-relaxed">
                {content.closingIntro}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 glass-card rounded-xl p-8 border border-white/10 flex flex-col justify-center">
            <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 font-mono">
              {content.affiliationTitle}
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
              {content.affiliationPoints.map((point, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0"></span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Section 2: Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <div className="glass-card p-8 border-cyan-500/20">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 shadow-sm">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Our Mission
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {content.mission}
            </p>
          </div>

          <div className="glass-card p-8 border-white/10">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-white/10 text-white flex items-center justify-center mb-4 shadow-sm">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Our Vision
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {content.vision}
            </p>
          </div>
        </div>

        {/* Section 3: What We Stand For */}
        <div>
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
              What We Stand For
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              The foundational principles guiding our community and activities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.values.map((item, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <div key={item.title} className="glass-card p-6">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 4: ZER0-DAY – Capture The Flag Competition */}
        <ZerodayGallerySection />

      </div>
    </div>
  );
}
