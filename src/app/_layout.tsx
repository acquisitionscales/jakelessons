import "../../global.css";

import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { useLanguageStore } from "@/stores/language";
import { poppinsFonts } from "../theme/fonts";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) {
    throw new Error("Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in the project .env file.");
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootNavigator />
    </ClerkProvider>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { loadedUserId, languageId, load } = useLanguageStore();
  const [fontsLoaded, fontError] = useFonts(poppinsFonts);
  const ready = isLoaded && (!isSignedIn || loadedUserId === userId) && (fontsLoaded || !!fontError);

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
