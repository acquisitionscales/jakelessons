import { useAuth } from "@clerk/expo";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-css/components";
import { SafeAreaView } from "react-native-safe-area-context";

import { images } from "@/theme/images";
import { languages } from "@/data/languages";
import { useLanguageStore } from "@/stores/language";
import type { LanguageId } from "@/types/learning";

const cardDetails = {
  es: { learners: "5M", flag: images.flags.es },
  en: { learners: "26M", flag: images.flags.en },
  fr: { learners: "5M", flag: images.flags.fr },
  ja: { learners: "4M", flag: images.flags.ja },
  de: { learners: "4M", flag: images.flags.de },
  nl: { learners: "30K", flag: images.flags.nl },
  it: { learners: "2M", flag: images.flags.it },
  pt: { learners: "800K", flag: images.flags.pt },
  ru: { learners: "2M", flag: images.flags.ru },
  ko: { learners: "100K", flag: images.flags.ko },
  pl: { learners: "500K", flag: images.flags.pl },
  tr: { learners: "1M", flag: images.flags.tr },
  ar: { learners: "1M", flag: images.flags.ar },
  zh: { learners: "900K", flag: images.flags.zh },
};

const firstPageSize = 10;

export default function LanguageSelection() {
  const { signOut } = useAuth();
  const [selectedId, setSelectedId] = useState<LanguageId | null>(null);
  const select = useLanguageStore((state) => state.select);

  async function chooseLanguage(id: LanguageId) {
    setSelectedId(id);
    try {
      await select(id);
    } catch {
      setSelectedId(null);
      Alert.alert("Could not save language", "Please try again.");
    }
  }

  const [viewportHeight, setViewportHeight] = useState(0);
  const [cardHeight, setCardHeight] = useState(0);

  function renderCard({ id, name }: (typeof languages)[number]) {
    const selected = selectedId === id;
    const { learners, flag } = cardDetails[id];
    return (
      <Pressable
        key={id}
        onLayout={id === languages[0].id ? (event) => setCardHeight(event.nativeEvent.layout.height) : undefined}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${name}, ${learners} learners`}
        disabled={selectedId !== null}
        onPress={() => void chooseLanguage(id)}
        style={({ pressed }) => [
          styles.card,
          selected && styles.selected,
          pressed && { opacity: 0.75 },
        ]}
      >
        <Image source={flag} style={styles.flag} resizeMode="cover" />
        <Text className="font-poppins-bold" style={styles.name}>{name}</Text>
        <View style={[styles.footer, selected && styles.activeFooter]}>
          <Text className="font-poppins-semibold" style={[styles.count, selected && styles.activeCount]}>
            {learners} LEARNERS
          </Text>
        </View>
      </Pressable>
    );
  }

  function confirmSignOut() {
    Alert.alert("Sign out?", "Return to the welcome screen?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void signOut() },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        onLayout={({ nativeEvent }) => setViewportHeight(nativeEvent.layout.height)}
        contentContainerStyle={styles.content}
      >
        <View style={{ minHeight: viewportHeight, paddingBottom: 16 }}>
          <View style={styles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={confirmSignOut} style={styles.back}>
              <View style={styles.chevron} />
            </Pressable>
            <View style={styles.track}>
              <View style={styles.progress} />
            </View>
          </View>
          <Image
            accessibilityLabel="Jake Lessons"
            source={images.logo}
            resizeMode="contain"
            style={styles.logo}
          />
          <Text accessibilityRole="header" className="font-poppins-bold" style={styles.title}>
            I want to learn...
          </Text>

          <View style={styles.grid}>
            {languages.slice(0, firstPageSize).map(renderCard)}
          </View>
        </View>
        <View style={[styles.grid, { minHeight: cardHeight * 2 + 10 }]}>
          {languages.slice(firstPageSize).map(renderCard)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8F9FF" },
  content: { flexGrow: 1, width: "100%", maxWidth: 520, alignSelf: "center", paddingHorizontal: "5%", paddingBottom: 16 },
  header: { flexDirection: "row", alignItems: "center" },
  back: { width: 44, height: 44, justifyContent: "center", paddingLeft: 4 },
  chevron: {
    width: 12, height: 12, borderLeftWidth: 2.5, borderBottomWidth: 2.5,
    borderColor: "#050A3E", transform: [{ rotate: "45deg" }],
  },
  track: { flex: 1, height: 9, borderRadius: 9, backgroundColor: "#DCE2F3" },
  progress: { width: "20%", height: 9, borderRadius: 9, backgroundColor: "#3925FF" },
  logo: { width: 114, height: 37, alignSelf: "center" },
  title: { fontSize: 24, lineHeight: 32, color: "#050A3E", textAlign: "center", marginTop: 13, marginBottom: 21 },
  grid: {
    flexGrow: 1, flexDirection: "row", flexWrap: "wrap", alignContent: "stretch",
    justifyContent: "space-between", rowGap: 10,
  },
  card: {
    width: "48%", alignItems: "center", paddingTop: 8, backgroundColor: "#FFFFFF",
    borderRadius: 15, borderWidth: 1, borderColor: "#D5DFFA",
    boxShadow: "0px 4px 10px rgba(48, 78, 172, 0.08)",
  },
  selected: { borderColor: "#3925FF" },
  flag: { width: 32, height: 32, borderRadius: 16, marginTop: "auto", borderWidth: 0.6, borderColor: "#D1D7E5" },
  name: { fontSize: 15, lineHeight: 21, color: "#050A3E", textAlign: "center", marginVertical: 5 },
  footer: {
    alignSelf: "stretch", marginTop: "auto", backgroundColor: "#E6EEFE", paddingVertical: 4,
    borderBottomLeftRadius: 14, borderBottomRightRadius: 14,
  },
  count: { fontSize: 10, lineHeight: 14, color: "#39476D", textAlign: "center" },
  activeFooter: { backgroundColor: "#3925FF" },
  activeCount: { color: "#FFFFFF" },
});
