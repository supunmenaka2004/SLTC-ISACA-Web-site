import type { PhotoFraming } from "@/lib/photoFraming";

export interface EventItem {
  id: string;
  title: string;
  category: string;
  status?: "Coming Soon" | "Upcoming" | "Completed";
  date: string;
  location?: string;
  description: string;
  image: string;
  photoSettings?: PhotoFraming;
  featured?: boolean;
}

export const eventsData: EventItem[] = [
  {
    id: "ev-1",
    title: "Explore Your Career in IT & Cybersecurity",
    category: "Workshop",
    status: "Coming Soon",
    date: "Coming Soon",
    description:
      "Discover the exciting career opportunities in Information Technology and Cybersecurity. This session aims to introduce students to potential career paths, industry expectations, and the skills needed to build a successful professional future.",
    image: "/hacking_workshop.jpg",
    featured: true,
  },
  {
    id: "ev-2",
    title: "SLTC Cybersecurity Challenge",
    category: "Competition",
    status: "Coming Soon",
    date: "Coming Soon",
    description:
      "Put your cybersecurity skills to the test! The Internal CTF is an exclusive competition for SLTC students, designed to challenge their technical knowledge, problem-solving abilities, and practical cybersecurity skills through hands-on challenges in areas such as cryptography, web security, and digital forensics.",
    image: "/cyber_summit.jpg",
    featured: true,
  },
  {
    id: "ev-3",
    title: "ZERO-DAY – Interuniversity CTF Challenge",
    category: "Competition",
    status: "Coming Soon",
    date: "Coming Soon",
    description:
      "Get ready to compete, collaborate, and conquer! ZERO-DAY is an interuniversity Capture The Flag competition that brings together cybersecurity enthusiasts from different universities to tackle real-world-inspired security challenges, showcase their skills, and connect with like-minded individuals.",
    image: "/it_audit.jpg",
    featured: true,
  },
];
