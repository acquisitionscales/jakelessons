import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import { posthog } from "@/config/posthog";
import { languages } from "@/data/languages";
import type { LanguageId } from "@/types/learning";

type LanguageState = {
  loadedUserId: string | null;
  languageId: LanguageId | null;
  load: (userId: string | null) => Promise<void>;
  select: (languageId: LanguageId | null) => Promise<void>;
};

const storageKey = (userId: string) => `language:${userId}`;
let loadVersion = 0;

export const useLanguageStore = create<LanguageState>((set, get) => ({
  loadedUserId: null,
  languageId: null,

  async load(userId) {
    const version = ++loadVersion;
    set({ loadedUserId: null, languageId: null });
    if (!userId) return;

    const stored = await AsyncStorage.getItem(storageKey(userId)).catch((error) => {
      console.warn("Could not load language.", error);
      return null;
    });
    if (version !== loadVersion) return;
    const language = languages.find(({ id }) => id === stored);
    set({ loadedUserId: userId, languageId: language?.id ?? null });
  },

  async select(languageId) {
    const { loadedUserId } = get();
    if (!loadedUserId) return;

    const key = storageKey(loadedUserId);
    if (languageId) {
      await AsyncStorage.setItem(key, languageId);
    } else {
      await AsyncStorage.removeItem(key);
    }
    if (get().loadedUserId !== loadedUserId) return;
    const previous = get().languageId;
    set({ languageId });
    if (languageId && previous !== languageId) {
      posthog?.capture("language_selected", { language: languageId, initial: !previous });
    }
  },
}));
