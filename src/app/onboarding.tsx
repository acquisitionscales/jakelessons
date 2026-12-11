import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// The source mockup includes phone chrome and controls. Show only its artwork.
const goalsCrop = { x: 8, y: 90, width: 949, height: 908, sourceWidth: 963, sourceHeight: 1633 };

const slides = [
  {
    title: "Build your vocabulary step by step",
    artwork: require("../../assets/images/onboarding/vocabulary.png"),
    aspectRatio: 944 / 812,
    top: "#F8F7FC",
    background: "#F7F6FC",
    dark: false,
  },
  {
    title: "Learn languages and discover new cultures",
    artwork: require("../../assets/images/onboarding/cultures.png"),
    aspectRatio: 946 / 770,
    top: "#192982",
    background: "#3930A7",
    dark: true,
  },
  {
    title: "Improve your listening and speaking skills",
    artwork: require("../../assets/images/onboarding/listening.png"),
    aspectRatio: 939 / 872,
    top: "#F8F8FC",
    background: "#F7F7FC",
    dark: false,
  },
  {
    title: "Reach your language goals",
    artwork: require("../../assets/images/onboarding/language-goals.png"),
    aspectRatio: goalsCrop.width / goalsCrop.height,
    crop: goalsCrop,
    top: "#012D96",
    background: "#012C8E",
    dark: true,
  },
];

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [viewport, setViewport] = useState<{ width: number; height: number }>();
  const pageWidth = Math.max(1, viewport?.width ?? width);
  const pageHeight = Math.max(1, viewport?.height ?? height);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const currentPage = useRef(0);
  const [activePage, setActivePage] = useState(0);
  const [accountMessage, setAccountMessage] = useState("");
  const activeSlide = slides[activePage];
  const contentWidth = Math.max(1, pageWidth - insets.left - insets.right);
  const contentHeight = Math.max(1, pageHeight - insets.top - insets.bottom);
  const artworkWidth = Math.min(contentWidth, Math.max(240, contentHeight * 0.63), 540);

  useEffect(() => {
    pager.current?.scrollTo({ x: currentPage.current * pageWidth, animated: false });
  }, [pageWidth]);

  function selectPage(index: number) {
    currentPage.current = index;
    setActivePage(index);
    setAccountMessage("");
  }

  return (
    <View
      style={[styles.screen, { backgroundColor: activeSlide.background }]}
      onLayout={({ nativeEvent: { layout } }) => {
        setViewport({ width: layout.width, height: layout.height });
      }}
    >
      <StatusBar style={activeSlide.dark ? "light" : "dark"} />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const index = Math.max(
            0,
            Math.min(slides.length - 1, Math.round(nativeEvent.contentOffset.x / pageWidth)),
          );
          if (index !== currentPage.current) selectPage(index);
        }}
        style={styles.pager}
      >
        {slides.map((slide, index) => {
          const foreground = slide.dark ? "#FFFFFF" : "#101044";
          const crop = slide.crop;
          const scale = crop ? artworkWidth / crop.width : 1;

          return (
            <View
              key={slide.title}
              style={{
                width: pageWidth,
                height: pageHeight,
                backgroundColor: slide.background,
                paddingLeft: insets.left,
                paddingRight: insets.right,
              }}
              accessibilityElementsHidden={index !== activePage}
              importantForAccessibility={index === activePage ? "auto" : "no-hide-descendants"}
            >
              <View style={{ height: insets.top, backgroundColor: slide.top }} />
              <ScrollView
                style={styles.pager}
                contentContainerStyle={styles.slide}
                showsVerticalScrollIndicator={false}
                contentInsetAdjustmentBehavior="never"
              >
                <View style={[styles.illustration, { backgroundColor: slide.top }]}>
                  <View style={{ width: artworkWidth, aspectRatio: slide.aspectRatio, overflow: "hidden" }}>
                    <Image
                      source={slide.artwork}
                      contentFit="contain"
                      allowDownscaling={!crop}
                      style={crop ? {
                        position: "absolute",
                        left: -crop.x * scale,
                        top: -crop.y * scale,
                        width: crop.sourceWidth * scale,
                        height: crop.sourceHeight * scale,
                      } : styles.artwork}
                      accessible
                      accessibilityLabel="Jake Lessons"
                    />
                  </View>
                </View>
                <Text
                  accessibilityRole="header"
                  style={[styles.title, { color: slide.dark ? "#FFFFFF" : "#101044" }]}
                >
                  {slide.title}
                </Text>
              </ScrollView>
              <View
                style={[
                  styles.footer,
                  {
                    paddingBottom: 8 + insets.bottom,
                    paddingHorizontal: Math.min(36, contentWidth * 0.09),
                  },
                ]}
              >
                <View style={styles.controls}>
                  <View style={styles.dots}>
                    {slides.map((destination, destinationIndex) => (
                      <Pressable
                        key={destination.title}
                        accessibilityRole="button"
                        accessibilityLabel={`Onboarding page ${destinationIndex + 1} of ${slides.length}`}
                        accessibilityState={{ selected: destinationIndex === index }}
                        style={styles.dotButton}
                        onPress={() => {
                          selectPage(destinationIndex);
                          pager.current?.scrollTo({ x: destinationIndex * pageWidth, animated: false });
                        }}
                      >
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: slide.dark ? "#FFFFFF" : "#4B13DC",
                              opacity: destinationIndex === index ? 1 : 0.35,
                            },
                          ]}
                        />
                      </Pressable>
                    ))}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.primaryButton}
                    onPress={() => setAccountMessage("Sign-up is coming soon.")}
                  >
                    <Text style={styles.primaryLabel}>Start learning</Text>
                  </Pressable>
                  <View style={styles.account}>
                    <Text style={[styles.accountLabel, { color: foreground }]}>Have an account?</Text>
                    <Pressable
                      accessibilityRole="button"
                      style={styles.loginButton}
                      onPress={() => setAccountMessage("Log in is coming soon.")}
                    >
                      <Text style={[styles.loginLabel, { color: slide.dark ? foreground : "#4B13DC" }]}>
                        Log in
                      </Text>
                    </Pressable>
                  </View>
                  {index === activePage && accountMessage ? (
                    <Text
                      accessibilityLiveRegion="polite"
                      style={[styles.accountLabel, { color: foreground, paddingBottom: 8 }]}
                    >
                      {accountMessage}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pager: { flex: 1 },
  slide: { flexGrow: 1, alignItems: "center" },
  illustration: { width: "100%", alignItems: "center" },
  artwork: { width: "100%", height: "100%" },
  title: {
    fontFamily: "Poppins-Bold",
    fontSize: 24,
    textAlign: "center",
    maxWidth: 470,
    paddingHorizontal: 22,
    marginVertical: 18,
  },
  footer: { alignItems: "center" },
  controls: { width: "100%", maxWidth: 440, alignItems: "center" },
  dots: { flexDirection: "row", marginBottom: 8 },
  dotButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5 },
  primaryButton: {
    width: "100%",
    minHeight: 54,
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 20,
    elevation: 3,
    boxShadow: "0 5px 14px rgba(20, 12, 74, 0.15)",
  },
  primaryLabel: {
    color: "#101044",
    fontFamily: "Poppins-Bold",
    fontSize: 20,
    textAlign: "center",
  },
  account: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center" },
  accountLabel: { fontFamily: "Poppins-Regular", fontSize: 15, textAlign: "center" },
  loginButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 5 },
  loginLabel: {
    fontFamily: "Poppins-SemiBold",
    fontSize: 15,
    textDecorationLine: "underline",
  },
});
