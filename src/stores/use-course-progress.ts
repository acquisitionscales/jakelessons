import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

type Completions = Record<string, string>;

export function useCourseProgress(key: string) {
  const [done, setDone] = useState<Completions | null>(null);
  const [saving, setSaving] = useState(false);
  const [today, setToday] = useState(new Date());

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((value) => {
        if (active) setDone(value ? JSON.parse(value) : {});
      })
      .catch(() => {
        if (active) Alert.alert("Could not load progress", "Reopen Home to try again.");
      });
    const timer = setInterval(() => setToday(new Date()), 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [key]);

  async function complete(id: string) {
    if (!done || saving || done[id]) return;
    const now = new Date();
    const next = { ...done, [id]: now.toDateString() };
    setSaving(true);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      setToday(now);
      setDone(next);
    } catch {
      Alert.alert("Could not save progress", "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const dates = Object.values(done ?? {});
  const xp = dates.filter((date) => date === today.toDateString()).length * 15;
  const day = new Date(today);
  if (!xp) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (dates.includes(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return { done, complete, saving, xp, streak };
}
