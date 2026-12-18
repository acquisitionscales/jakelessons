import { useUser } from "@clerk/expo";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { languages } from "@/data/languages";
import { lessons } from "@/data/lessons";
import { units } from "@/data/units";
import { useLanguageStore } from "@/stores/language";
import { useCourseProgress } from "@/stores/use-course-progress";
import { images } from "@/theme/images";
import type { Language, Lesson } from "@/types/learning";

const greetings = {
  es: "Hola",
  en: "Hello",
  fr: "Bonjour",
  ja: "こんにちは",
  de: "Hallo",
  nl: "Hallo",
  it: "Ciao",
  pt: "Olá",
  ru: "Привет",
  ko: "안녕하세요",
  pl: "Cześć",
  tr: "Merhaba",
  ar: "مرحبًا",
  zh: "你好",
};

export default function Home() {
  const { user } = useUser();
  const id = useLanguageStore((state) => state.languageId);
  const language = languages.find((item) => item.id === id);
  if (!user || !language) return null;
  const name = user.firstName || user.username || user.primaryEmailAddress?.emailAddress.split("@")[0];
  const storageKey = "progress:" + user.id + ":" + id;
  return <Dashboard key={storageKey} storageKey={storageKey} language={language} name={name} />;
}

function Dashboard({
  storageKey,
  language,
  name,
}: {
  storageKey: string;
  language: Language;
  name?: string;
}) {
  const select = useLanguageStore((state) => state.select);
  const { done, complete, saving, xp, streak } = useCourseProgress(storageKey);
  const [panel, setPanel] = useState<"languages" | "plan" | "all" | Lesson | null>(null);
  const [switching, setSwitching] = useState(false);
  const course = units
    .filter((unit) => unit.languageId === language.id)
    .flatMap((unit) => lessons.filter((lesson) => lesson.unitId === unit.id));
  const remaining = course.filter((item) => !done?.[item.id]);
  const current = remaining[0] ?? course[0];
  const count = course.length - remaining.length;
  const next = (remaining.length ? remaining : course).slice(1, 3);
  const plan = remaining.slice(0, Math.max(0, 2 - xp / 15));

  async function changeLanguage(id: Language["id"]) {
    setSwitching(true);
    try {
      await select(id);
      setPanel(null);
    } catch {
      Alert.alert("Could not save language", "Please try again.");
    } finally {
      setSwitching(false);
    }
  }

  function card(item: Lesson, featured = false) {
    const topic = item.id.split("-")[1] as keyof typeof images.lessons;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        onPress={() => setPanel(item)}
        style={[s.card, featured && s.featured]}
      >
        <Image
          source={images.lessons[topic] ?? images.lessons.hello}
          style={featured ? s.large : s.thumb}
        />
        <View style={{ flex: 1 }}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              {featured && <Text style={s.small}>Unit 1 • Lesson {course.indexOf(current) + 1}</Text>}
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.detail}>{item.goals.join(" · ")}</Text>
            </View>
            <View style={[s.round, featured && { width: 35, height: 35 }]}>
              <SymbolView
                size={16}
                tintColor="#5831FF"
                name={
                  featured
                    ? { ios: "play.fill", android: "play_arrow", web: "play_arrow" }
                    : { ios: "chevron.right", android: "chevron_right", web: "chevron_right" }
                }
              />
            </View>
          </View>
          {featured && (
            <View style={[s.row, { marginTop: 10 }]}>
              <View style={[s.track, { flex: 1 }]}>
                <View style={[s.fill, { width: `${(count / course.length) * 100}%` }]} />
              </View>
              <Text style={s.small}>
                {count}/{course.length} lessons
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={s.screen}>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <View style={s.sun} />
        <View style={[s.row, { paddingHorizontal: 8 }]}>
          <Image
            accessibilityLabel="Jake Lessons"
            source={images.logo}
            resizeMode="contain"
            style={s.logo}
          />
          <View style={{ flex: 1 }} />
          <Text accessibilityLabel={streak + " day streak"} style={s.badge}>
            🔥 {streak}
          </Text>
          <Text accessibilityLabel={count + " lessons completed"} style={s.badge}>
            ⭐ {count}/{course.length}
          </Text>
          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Today's plan"
            onPress={() => setPanel("plan")}
          >
            <SymbolView
              name={{ ios: "bell", android: "notifications", web: "notifications" }}
              tintColor="#050837"
              size={20}
            />
          </Pressable>
        </View>
        <View style={s.intro}>
          <Text style={s.greeting}>
            {greetings[language.id]}
            {name && ", " + name}! 👋
          </Text>
          <Text style={s.subtitle}>Keep learning {language.name} today!</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPanel("languages")}
            style={[s.row, s.picker]}
          >
            <Image source={images.flags[language.id]} style={s.flag} />
            <Text style={s.bold}>{language.name}</Text>
            <SymbolView
              name={{ ios: "chevron.down", android: "expand_more", web: "expand_more" }}
              size={14}
              tintColor="#3116AF"
            />
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => setPanel("plan")} style={[s.row, s.goal]}>
          <View style={{ flex: 1 }}>
            <Text style={s.detail}>Your goal</Text>
            <Text style={s.title}>
              <Text style={s.greeting}>{xp}</Text> / 30 XP
            </Text>
            <View style={[s.track, { height: 10, marginTop: 8, backgroundColor: "#B7D2FB" }]}>
              <View
                style={[
                  s.fill,
                  { width: `${Math.min(100, (xp / 30) * 100)}%`, backgroundColor: "#006AFF" },
                ]}
              />
            </View>
          </View>
          <Text style={{ fontSize: 62 }}>📚</Text>
        </Pressable>
        <View style={[s.row, s.premium]}>
          <View style={s.wave} />
          <Text style={s.crown}>👑</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.title, s.white]}>Unlock Premium Plus</Text>
            <Text style={[s.small, s.white]}>All lessons, AI tutor, and more</Text>
          </View>
          <View style={[s.round, { backgroundColor: "white" }]}>
            <SymbolView
              name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
              size={15}
              tintColor="#5023FF"
            />
          </View>
        </View>
        <View style={[s.row, s.heading]}>
          <Text style={s.section}>
            {current && !remaining.length ? "Review lessons" : "Continue learning"}
          </Text>
          {current && (
            <Pressable hitSlop={8} onPress={() => setPanel("all")}>
              <Text style={s.link}>View all</Text>
            </Pressable>
          )}
        </View>
        {!done ? (
          <Text style={s.detail}>Loading progress…</Text>
        ) : current ? (
          card(current, true)
        ) : (
          <Text style={s.detail}>
            {language.name} lessons are coming soon. Choose Spanish, French or Italian above to start
            learning.
          </Text>
        )}
        {!!next.length && done && (
          <>
            <Text style={[s.section, s.heading]}>Next lessons</Text>
            <View style={s.nextLessons}>{next.map((item) => card(item))}</View>
          </>
        )}
      </ScrollView>
      <Modal transparent animationType="slide" visible={!!panel} onRequestClose={() => setPanel(null)}>
        <View style={s.overlay}>
          <View style={s.sheet}>
            <View style={[s.row, { marginBottom: 12 }]}>
              <Text style={s.section}>
                {panel === "languages"
                  ? "Choose language"
                  : panel === "plan"
                    ? "Today’s plan"
                    : panel === "all"
                      ? "All lessons"
                      : panel?.title}
              </Text>
              <Pressable hitSlop={8} onPress={() => setPanel(null)}>
                <Text style={s.link}>Close</Text>
              </Pressable>
            </View>
            <ScrollView>
              {panel === "languages" &&
                languages.map(({ id, name }) => (
                  <Pressable
                    key={id}
                    disabled={switching}
                    style={s.option}
                    onPress={() => changeLanguage(id)}
                  >
                    <Image source={images.flags[id]} style={s.flag} />
                    <Text style={id === language.id ? s.link : s.bold}>{name}</Text>
                  </Pressable>
                ))}
              {panel === "plan" && (
                <Text style={s.detail}>
                  {!current
                    ? "No lessons available yet."
                    : plan.length
                      ? "Complete these lessons to reach 30 XP."
                      : "You’ve finished today’s plan!"}
                </Text>
              )}
              {(panel === "plan" || panel === "all") &&
                (panel === "plan" ? plan : course).map((item) => (
                  <Pressable key={item.id} style={s.option} onPress={() => setPanel(item)}>
                    <Text style={s.bold}>
                      {done?.[item.id] ? "✓ " : ""}
                      {item.title}
                    </Text>
                  </Pressable>
                ))}
              {panel && typeof panel === "object" && (
                <>
                  <Text style={s.detail}>{panel.goals.join(" · ")}</Text>
                  {[...panel.vocabulary, ...panel.phrases].map((entry) => (
                    <View key={entry.text} style={s.option}>
                      <Text style={s.bold}>{entry.text}</Text>
                      <Text style={[s.detail, { flexShrink: 1 }]}>{entry.english}</Text>
                    </View>
                  ))}
                  <Text style={s.detail}>
                    {panel.activities.find((activity) => activity.type === "repeat")?.instruction}
                  </Text>
                  {done && !done[panel.id] && (
                    <Pressable
                      disabled={saving}
                      style={s.finish}
                      onPress={async () => {
                        await complete(panel.id);
                        setPanel(null);
                      }}
                    >
                      <Text style={[s.bold, s.white]}>Mark complete · +15 XP</Text>
                    </Pressable>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const ink = "#050837";
const muted = "#494D76";
const paper = "#FEF8F4";
const bold = { fontFamily: "Poppins-Bold", color: ink };
const regular = { fontFamily: "Poppins-Regular", color: muted };
const surface = {
  backgroundColor: "white",
  boxShadow: "0px 2px 7px rgba(51, 23, 72, 0.09)",
};
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper },
  body: { padding: 16, paddingTop: 9, maxWidth: 560, width: "100%", alignSelf: "center" },
  sun: {
    position: "absolute",
    right: -95,
    top: 48,
    width: 195,
    height: 123,
    borderTopLeftRadius: 115,
    borderBottomLeftRadius: 48,
    backgroundColor: "#FFEAB9",
    transform: [{ rotate: "12deg" }],
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: "40%", height: 43, flexShrink: 1 },
  badge: {
    ...surface,
    ...bold,
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },
  intro: { marginHorizontal: 8, marginTop: 20, marginBottom: 18 },
  greeting: { ...bold, fontSize: 24, lineHeight: 31, letterSpacing: -0.8 },
  subtitle: { ...regular, fontSize: 13 },
  picker: {
    ...surface,
    alignSelf: "flex-start",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginTop: 16,
  },
  flag: { width: 20, height: 20, borderRadius: 10 },
  bold: { ...bold, fontSize: 13 },
  goal: {
    backgroundColor: "#D4E8FF",
    borderRadius: 18,
    paddingHorizontal: 20,
    minHeight: 102,
    paddingVertical: 9,
  },
  track: { height: 9, borderRadius: 10, backgroundColor: "#DFE7F8" },
  fill: { height: "100%", backgroundColor: "#08C47C", borderRadius: 10 },
  premium: {
    backgroundColor: "#6835EE",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 16,
    gap: 14,
    overflow: "hidden",
  },
  wave: {
    position: "absolute",
    right: -28,
    bottom: -75,
    width: 150,
    height: 115,
    backgroundColor: "#8054ED",
    borderRadius: 65,
    transform: [{ rotate: "-22deg" }],
  },
  crown: {
    fontSize: 27,
    backgroundColor: "#936EFF",
    borderRadius: 12,
    overflow: "hidden",
    padding: 5,
    textAlign: "center",
    minWidth: 48,
  },
  white: { color: "white" },
  heading: { marginTop: 22, marginHorizontal: 2, justifyContent: "space-between" },
  section: { ...bold, fontSize: 17, letterSpacing: -0.6, flexShrink: 1 },
  link: { fontFamily: "Poppins-SemiBold", color: "#532AFF", fontSize: 12 },
  card: {
    ...surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 12,
    borderRadius: 13,
  },
  nextLessons: { marginTop: 12, gap: 18 },
  featured: { marginTop: 12, paddingVertical: 13, borderRadius: 16 },
  large: { width: "27%", height: "100%", minHeight: 76, borderRadius: 14 },
  thumb: { width: "21%", aspectRatio: 1.65, borderRadius: 12 },
  title: { ...bold, fontSize: 14, letterSpacing: -0.45 },
  detail: { ...regular, fontSize: 11.5 },
  small: { ...regular, fontSize: 10.5 },
  round: {
    width: 27,
    height: 27,
    borderRadius: 20,
    backgroundColor: "#EEE8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(5,8,55,0.35)" },
  sheet: {
    backgroundColor: paper,
    maxHeight: "80%",
    padding: 24,
    paddingBottom: 45,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  option: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  finish: {
    backgroundColor: "#5831FF",
    padding: 14,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 20,
  },
});
