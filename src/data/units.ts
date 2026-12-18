import type { Unit } from "@/types/learning";

export const units = [
  {
    id: "es-basics",
    languageId: "es",
    title: "First conversations",
    level: "beginner",
  },
  {
    id: "fr-basics",
    languageId: "fr",
    title: "First conversations",
    level: "beginner",
  },
  {
    id: "it-basics",
    languageId: "it",
    title: "First conversations",
    level: "beginner",
  },
] as const satisfies readonly Unit[];
