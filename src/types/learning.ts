export type LanguageId = "es" | "en" | "fr" | "ja" | "de" | "nl" | "it" | "pt" | "ru" | "ko" | "pl" | "tr" | "ar" | "zh";

export interface Language {
  id: LanguageId;
  name: string;
  nativeName: string;
  locale: string;
}

export interface Unit {
  id: string;
  languageId: LanguageId;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
}

export interface Translation {
  text: string;
  english: string;
}

export interface Activity {
  type: "listen" | "repeat" | "roleplay";
  instruction: string;
}

export interface Lesson {
  id: string;
  unitId: Unit["id"];
  title: string;
  goals: string[];
  vocabulary: Translation[];
  phrases: Translation[];
  activities: Activity[];
  teacherPrompt: string;
}
