export type SkillIconKey =
  | "html5"
  | "css3"
  | "javascript"
  | "react"
  | "nextjs"
  | "tailwindcss"
  | "python"
  | "django"
  | "postgresql"
  | "supabase"
  | "git"
  | "github"
  | "vscode"
  | "vercel"
  | "render";

export type Skill = {
  name: string;
  icon: SkillIconKey;
  brandColor: string;
  /** Subtle float duration in seconds; omit on items that stay static. */
  floatDuration?: number;
  floatDelay?: number;
};

export type SkillGroup = {
  code: string;
  title: string;
  skills: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    code: "01 // FRONTEND",
    title: "Frontend Development",
    skills: [
      {
        name: "HTML5",
        icon: "html5",
        brandColor: "#E34F26",
        floatDuration: 4.8,
        floatDelay: 0.1,
      },
      {
        name: "CSS3",
        icon: "css3",
        brandColor: "#1572B6",
      },
      {
        name: "JavaScript",
        icon: "javascript",
        brandColor: "#F7DF1E",
        floatDuration: 5.4,
        floatDelay: 0.6,
      },
      {
        name: "React",
        icon: "react",
        brandColor: "#61DAFB",
        floatDuration: 4.5,
        floatDelay: 0.3,
      },
      {
        name: "Next.js",
        icon: "nextjs",
        brandColor: "#FFFFFF",
      },
      {
        name: "Tailwind CSS",
        icon: "tailwindcss",
        brandColor: "#06B6D4",
        floatDuration: 5.8,
        floatDelay: 0.9,
      },
    ],
  },
  {
    code: "02 // BACKEND",
    title: "Backend Development",
    skills: [
      {
        name: "Python",
        icon: "python",
        brandColor: "#3776AB",
        floatDuration: 5.1,
        floatDelay: 0.2,
      },
      {
        name: "Django",
        icon: "django",
        brandColor: "#44B78B",
      },
    ],
  },
  {
    code: "03 // DATABASE",
    title: "Database & Storage",
    skills: [
      {
        name: "PostgreSQL",
        icon: "postgresql",
        brandColor: "#4169E1",
        floatDuration: 5.0,
        floatDelay: 0.4,
      },
      {
        name: "Supabase",
        icon: "supabase",
        brandColor: "#3ECF8E",
      },
    ],
  },
  {
    code: "04 // DEVELOPMENT_TOOLS",
    title: "Development Tools",
    skills: [
      {
        name: "Git",
        icon: "git",
        brandColor: "#F05032",
      },
      {
        name: "GitHub",
        icon: "github",
        brandColor: "#FFFFFF",
        floatDuration: 5.3,
        floatDelay: 0.5,
      },
      {
        name: "Visual Studio Code",
        icon: "vscode",
        brandColor: "#007ACC",
      },
    ],
  },
  {
    code: "05 // DEPLOYMENT",
    title: "Deployment & Hosting",
    skills: [
      {
        name: "Vercel",
        icon: "vercel",
        brandColor: "#FFFFFF",
        floatDuration: 4.9,
        floatDelay: 0.3,
      },
      {
        name: "Render",
        icon: "render",
        brandColor: "#46E3B7",
      },
    ],
  },
];
