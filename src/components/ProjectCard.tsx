"use client";

import { motion } from "framer-motion";
import { FolderGit2, ExternalLink, Clock, Trophy, Presentation } from "lucide-react";
import { ProjectItem } from "@/data/projectsData";

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const getStatusBadge = (status: ProjectItem["status"]) => {
    switch (status) {
      case "Coming Soon":
        return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
      case "Active":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "Completed":
        return "bg-blue-500/15 text-blue-300 border-blue-500/30";
      case "Ongoing":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  };

  const renderCategoryIcon = () => {
    const cat = project.category.toLowerCase();
    if (cat.includes("workshop")) return <Presentation className="w-5 h-5" />;
    if (cat.includes("competition") || cat.includes("ctf")) return <Trophy className="w-5 h-5" />;
    return <FolderGit2 className="w-5 h-5" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="pro-dark-card p-6 flex flex-col justify-between"
    >
      <div>
        {project.image && (
          <div className="w-full h-44 rounded-lg overflow-hidden bg-slate-900 border border-slate-800/80 mb-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.image}
              alt={project.name}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Header: Title & Status */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0">
              {renderCategoryIcon()}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-cyan-400 font-mono uppercase tracking-wider font-semibold block mb-0.5">
                {project.category}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                {project.name}
              </h3>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded text-[10px] font-bold border shrink-0 font-mono uppercase tracking-wider whitespace-nowrap ${getStatusBadge(
              project.status
            )}`}
          >
            {project.status}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed my-4">
          {project.description}
        </p>

        {/* Tech Stack Tags (only when explicitly provided) */}
        {project.technologies && project.technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 my-4">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 text-[11px] font-mono"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Link or Coming Soon Notice */}
      <div className="pt-4 mt-2 border-t border-slate-800/80 flex items-center gap-3">
        {project.demoUrl ? (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors font-mono"
          >
            <span>View Project</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors font-mono"
          >
            <span>View Documentation</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400/80" />
            <span>Coming Soon</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
