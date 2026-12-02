export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "Coming Soon" | "Active" | "Completed" | "Ongoing";
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  image?: string;
}

export const projectsData: ProjectItem[] = [
  {
    id: "proj-1",
    name: "Explore Your Career in IT & Cybersecurity",
    category: "Workshop",
    description:
      "Discover the exciting career opportunities in Information Technology and Cybersecurity. This session aims to introduce students to potential career paths, industry expectations, and the skills needed to build a successful professional future.",
    status: "Coming Soon",
    technologies: [],
  },
  {
    id: "proj-2",
    name: "SLTC Cybersecurity Challenge",
    category: "Competition",
    description:
      "Put your cybersecurity skills to the test! The Internal CTF is an exclusive competition for SLTC students, designed to challenge their technical knowledge, problem-solving abilities, and practical cybersecurity skills through hands-on challenges in areas such as cryptography, web security, and digital forensics.",
    status: "Coming Soon",
    technologies: [],
  },
  {
    id: "proj-3",
    name: "ZERO-DAY – Interuniversity CTF Challenge",
    category: "Competition",
    description:
      "Get ready to compete, collaborate, and conquer! ZERO-DAY is an interuniversity Capture The Flag competition that brings together cybersecurity enthusiasts from different universities to tackle real-world-inspired security challenges, showcase their skills, and connect with like-minded individuals.",
    status: "Coming Soon",
    technologies: [],
  },
];
