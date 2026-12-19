import "../../global.css";

import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { PostHogProvider } from "posthog-react-native";
import { useEffect } from "react";

import { posthog } from "@/config/posthog";
import { useLanguageStore } from "@/stores/language";
import { poppinsFonts } from "../theme/fonts";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) {
    throw new Error("Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in the project .env file.");
  }

  const appTree = <RootNavigator />;

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {posthog ? (
        <PostHogProvider client={posthog} autocapture={false}>
          {appTree}
        </PostHogProvider>
      ) : (
        appTree
      )}
    </ClerkProvider>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const pathname = usePathname();
  const { loadedUserId, languageId, load } = useLanguageStore();
  const [fontsLoaded, fontError] = useFonts(poppinsFonts);
  const ready = isLoaded && (!isSignedIn || loadedUserId === userId) && (fontsLoaded || !!fontError);

  useEffect(() => {
    const client = posthog;
    if (!client || !isLoaded) return;
    let active = true;
    async function syncAnalytics(analytics: NonNullable<typeof posthog>) {
      await analytics.ready();
      if (!active) return;
      const previous = analytics.getDistinctId();
      // Clerk IDs persist across launches. Keep anonymous sessions intact.
      if (previous !== userId && previous.startsWith("user_")) analytics.reset();
      if (userId && previous !== userId) analytics.identify(userId);
      if (ready) await analytics.screen(pathname === "/" ? "home" : pathname.slice(1));
    }
    void syncAnalytics(client).catch(() => {
      if (__DEV__) console.warn("PostHog could not sync the current screen.");
    });
    return () => { active = false; };
  }, [isLoaded, userId, ready, pathname]);

  useEffect(() => {
    if (isLoaded) void load(userId);
  }, [isLoaded, userId, load]);

  useEffect(() => {
    if (fontError) {
      console.warn("Could not load Poppins.", fontError);
    }

    if (ready) {
      SplashScreen.hide();
    }
  }, [fontError, ready]);

  if (!ready) {
    return null;
  }

  return (
    <Stack>
      <Stack.Protected guard={!!isSignedIn && !!languageId}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!isSignedIn && !languageId}>
        <Stack.Screen name="language-selection" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="sign-up" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
