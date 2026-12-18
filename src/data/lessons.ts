import type { Activity, Lesson } from "@/types/learning";
import type { units } from "./units";

type UnitId = (typeof units)[number]["id"];

const speakingPractice: Activity[] = [
  { type: "listen", instruction: "Listen to the teacher say the phrase." },
  { type: "repeat", instruction: "Repeat the phrase aloud." },
  { type: "roleplay", instruction: "Try the conversation with your teacher." },
];

const audioGuidance =
  "Speak slowly. Model the phrase, then invite the learner to repeat it. " +
  "Pause for a spoken reply after each question. Give one short tip in English if needed. ";

export const lessons: (Lesson & { unitId: UnitId })[] = [
  {
    id: "es-hello",
    unitId: "es-basics",
    title: "Meeting someone",
    goals: ["Say hello", "Introduce yourself by name"],
    vocabulary: [{ text: "Hola", english: "Hello" }],
    phrases: [{ text: "Me llamo Alex.", english: "My name is Alex." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'Hola' and 'Me llamo Alex.' Then greet the learner in Spanish and ask their name. Accept any name.",
  },
  {
    id: "es-cafe",
    unitId: "es-basics",
    title: "At the café",
    goals: ["Ask for water politely"],
    vocabulary: [
      { text: "agua", english: "water" },
      { text: "por favor", english: "please" },
    ],
    phrases: [{ text: "Un agua, por favor.", english: "Some water, please." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'Un agua, por favor.' Then play a café server and ask in Spanish what the learner would like to drink.",
  },
  {
    id: "fr-hello",
    unitId: "fr-basics",
    title: "Meeting someone",
    goals: ["Say hello", "Introduce yourself by name"],
    vocabulary: [{ text: "Bonjour", english: "Hello" }],
    phrases: [{ text: "Je m’appelle Alex.", english: "My name is Alex." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'Bonjour' and 'Je m’appelle Alex.' Then greet the learner in French and ask their name. Accept any name.",
  },
  {
    id: "fr-cafe",
    unitId: "fr-basics",
    title: "At the café",
    goals: ["Ask for water politely"],
    vocabulary: [
      { text: "eau", english: "water" },
      { text: "s’il vous plaît", english: "please" },
    ],
    phrases: [{ text: "De l’eau, s’il vous plaît.", english: "Some water, please." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'De l’eau, s’il vous plaît.' Then play a café server and ask in French what the learner would like to drink.",
  },
  {
    id: "it-hello",
    unitId: "it-basics",
    title: "Meeting someone",
    goals: ["Say hello", "Introduce yourself by name"],
    vocabulary: [{ text: "Ciao", english: "Hello" }],
    phrases: [{ text: "Mi chiamo Alex.", english: "My name is Alex." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'Ciao' and 'Mi chiamo Alex.' Then greet the learner in Italian and ask their name. Accept any name.",
  },
  {
    id: "it-cafe",
    unitId: "it-basics",
    title: "At the café",
    goals: ["Ask for water politely"],
    vocabulary: [
      { text: "acqua", english: "water" },
      { text: "per favore", english: "please" },
    ],
    phrases: [{ text: "Dell’acqua, per favore.", english: "Some water, please." }],
    activities: speakingPractice,
    teacherPrompt:
      audioGuidance +
      "Teach 'Dell’acqua, per favore.' Then play a café server and ask in Italian what the learner would like to drink.",
  },
  ...extraLessons("es-basics", "estación", "¿Dónde está la estación?", "hermana", "Esta es mi hermana."),
  ...extraLessons("fr-basics", "gare", "Où est la gare ?", "sœur", "Voici ma sœur."),
  ...extraLessons("it-basics", "stazione", "Dov’è la stazione?", "sorella", "Questa è mia sorella."),
];

function extraLessons(
  unitId: UnitId,
  station: string,
  directions: string,
  sister: string,
  introduction: string,
): (Lesson & { unitId: UnitId })[] {
  const prefix = unitId.split("-")[0];
  return [
    {
      id: prefix + "-travel",
      unitId,
      title: "Travel and places",
      goals: ["Ask for directions"],
      vocabulary: [{ text: station, english: "station" }],
      phrases: [{ text: directions, english: "Where is the station?" }],
      activities: speakingPractice,
      teacherPrompt: audioGuidance + "Teach '" + directions + "' and roleplay giving directions.",
    },
    {
      id: prefix + "-people",
      unitId,
      title: "People and relationships",
      goals: ["Introduce a family member"],
      vocabulary: [{ text: sister, english: "sister" }],
      phrases: [{ text: introduction, english: "This is my sister." }],
      activities: speakingPractice,
      teacherPrompt: audioGuidance + "Teach '" + introduction + "' and practice family introductions.",
    },
  ];
}
