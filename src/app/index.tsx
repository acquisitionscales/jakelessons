import { useAuth } from "@clerk/expo";
import { Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const { signOut } = useAuth();
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>
        Welcome to Jakelessons
      </Text>
      <Pressable accessibilityRole="button" style={styles.onboardingLink} onPress={() => void signOut()}>
        <Text style={styles.linkLabel}>Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
  },
  title: {
    color: "#0B1F3B",
    fontFamily: "Poppins-Bold",
    fontSize: 32,
    textAlign: "center",
  },
  onboardingLink: {
    borderRadius: 999,
    backgroundColor: "#0067FF",
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  linkLabel: {
    fontFamily: "Poppins-SemiBold",
    color: "#FFFFFF",
  },
});
