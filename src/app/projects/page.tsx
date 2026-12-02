"use client";

import { useEffect, useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projectsData, ProjectItem } from "@/data/projectsData";
import { observePublicSiteData } from "@/lib/siteDataClient";

export default function ProjectsPage() {
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(projectsData);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    return observePublicSiteData((data) => {
      if (Array.isArray(data?.projects)) {
        setProjectsList(data.projects);
      }
    });
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(projectsList.map((p) => p.category).filter(Boolean))),
  ];

  const filteredProjects = projectsList.filter((proj) =>
    activeCategory === "All" ? true : proj.category === activeCategory
  );

  return (
    <div className="pt-32 pb-24 font-sans bg-[#070d19] text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title Header */}
        <div className="mb-12 pb-8 border-b border-white/10">
          <div className="inline-block px-3 py-1 rounded bg-cyan-500/10 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3 font-mono border border-cyan-500/20">
            Student Initiatives &amp; Events
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Our Projects
          </h1>
          <p className="text-slate-300 text-base mt-2 max-w-2xl">
            Explore our upcoming workshops, competitions, and key initiatives organized by the ISACA Student Group.
          </p>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12 font-mono">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-cyan-400 text-[#070d19] font-bold shadow-md"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 p-8 rounded-xl border border-white/10 bg-slate-900/40 font-mono">
            <p className="text-slate-400 text-sm">No projects available right now.</p>
          </div>
        )}

      </div>
    </div>
  );
}
