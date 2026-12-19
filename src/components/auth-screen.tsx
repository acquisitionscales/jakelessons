import { isClerkAPIResponseError, useSignIn, useSignUp, useSSO } from "@clerk/expo";
import { makeRedirectUri } from "expo-auth-session";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { type ComponentRef, useCallback, useRef, useState } from "react";
import {
  Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { posthog } from "@/config/posthog";

const ink = "#08082E";
const muted = "#403E79";
const blue = "#006BFF";
const background = "#F5F5FE";
const surface = "#FAFAFE";
const border = "#D6D6E8";
const codeLength = 6;
const fieldMinHeight = 50;

const providers = [
  { name: "Google", strategy: "oauth_google", icon: require("../../assets/images/auth/google.png") },
  { name: "Facebook", strategy: "oauth_facebook", icon: require("../../assets/images/auth/facebook.png") },
  { name: "Apple", strategy: "oauth_apple", icon: require("../../assets/images/auth/apple.png") },
] as const;

function getAuthMessage(error: unknown, fallback: string) {
  if (isClerkAPIResponseError(error)) {
    return error.errors[0]?.longMessage || error.errors[0]?.message || fallback;
  }
  return fallback;
}

export function AuthScreen({ mode }: { mode: "sign-up" | "sign-in" }) {
  const signingUp = mode === "sign-up";
  const action = signingUp ? "Sign Up" : "Sign In";
  const { signUp } = useSignUp();
  const { signIn } = useSignIn();
  const { startSSOFlow } = useSSO();
  const { width } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [codeMessage, setCodeMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const codeInput = useRef<ComponentRef<typeof TextInput>>(null);
  const focusCodeInput = useCallback(() => codeInput.current?.focus(), []);
  const requestInProgress = useRef(false);

  async function runAuthRequest(request: () => Promise<void>, onError: (error: unknown) => void) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setBusy(true);
    try {
      await request();
    } catch (error) {
      onError(error);
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  function openVerification() {
    void runAuthRequest(async () => {
      setAuthMessage("");
      setCodeMessage("");
      const emailAddress = email.trim();
      if (!emailAddress || (signingUp && !password)) {
        setAuthMessage(signingUp ? "Enter your email and password." : "Enter your email address.");
        return;
      }
      Keyboard.dismiss();
      if (signingUp) {
        await signUp.reset();
        const { error } = await signUp.password({ emailAddress, password });
        if (error) throw error;
        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) throw sendError;
      } else {
        await signIn.reset();
        const { error } = await signIn.emailCode.sendCode({ emailAddress });
        if (error) throw error;
      }
      setCode("");
      setVerificationOpen(true);
    }, (error) => setAuthMessage(getAuthMessage(error, "Couldn’t send a code. Try again.")));
  }

  function closeVerification() {
    if (requestInProgress.current) return;
    Keyboard.dismiss();
    setVerificationOpen(false);
  }

  function updateCode(value: string) {
    if (requestInProgress.current) return;
    const digits = value.replace(/[^0-9]/g, "").slice(0, codeLength);
    setCode(digits);
    setCodeMessage("");
    if (digits.length < codeLength) return;

    void runAuthRequest(async () => {
      const attempt = signingUp ? signUp : signIn;
      if (attempt.status !== "complete") {
        const { error } = signingUp
          ? await signUp.verifications.verifyEmailCode({ code: digits })
          : await signIn.emailCode.verifyCode({ code: digits });
        if (error) throw error;
      }
      if (attempt.status !== "complete") {
        setCode("");
        setCodeMessage("This account requires an additional verification step.");
        return;
      }
      const { error } = await attempt.finalize();
      if (error) throw error;
      posthog?.capture(signingUp ? "sign_up_completed" : "sign_in_completed", { method: "email" });
      Keyboard.dismiss();
      setVerificationOpen(false);
    }, (error) => {
      setCode("");
      setCodeMessage(getAuthMessage(error, "Couldn’t verify the code. Try again."));
    });
  }

  function continueWithProvider(provider: (typeof providers)[number]) {
    const { strategy, name } = provider;
    void runAuthRequest(async () => {
      setAuthMessage("");
      Keyboard.dismiss();
      const result = await startSSOFlow({ strategy, redirectUrl: makeRedirectUri({ path: "sign-in" }) });
      if (result.createdSessionId && result.setActive) {
        await result.setActive({ session: result.createdSessionId });
      } else if (result.signUp?.status === "missing_requirements" || result.signIn?.status === "needs_second_factor") {
        setAuthMessage("This account requires an additional step. Try continuing with email.");
      }
    }, (error) => setAuthMessage(getAuthMessage(error, `Couldn’t continue with ${name}. Try again.`)));
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={[styles.content, { width: Math.min(width * 0.78, 440) }]}>
            <View style={styles.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={styles.back}
                onPress={() => router.canGoBack() ? router.back() : router.replace("/onboarding")}
              >
                <View style={styles.chevron} />
              </Pressable>
              <Image
                source={require("../../assets/images/auth/logo.png")}
                style={styles.logo}
                accessible
                accessibilityLabel="Jake Lessons"
              />
            </View>
            <Text accessibilityRole="header" style={[styles.title, { fontSize: Math.min(width * 0.061, 30) }]}>
              {signingUp ? "Create your account" : "Welcome back"}
            </Text>
            <Text style={styles.subtitle}>
              {signingUp ? "Start your language journey today ✨" : "Continue your language journey ✨"}
            </Text>
            <Image source={require("../../assets/images/auth/flags.png")} style={styles.flags} />

            <View style={styles.fields}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  accessibilityLabel="Email"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  keyboardType="email-address"
                  editable={!busy}
                  placeholder="alex@gmail.com"
                  placeholderTextColor={muted}
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                />
              </View>
              {signingUp ? (
                <View style={[styles.field, styles.passwordField]}>
                  <View style={styles.passwordEntry}>
                    <Text style={styles.fieldLabel}>Password</Text>
                    <TextInput
                      accessibilityLabel="Password"
                      autoCapitalize="none"
                      autoComplete="new-password"
                      autoCorrect={false}
                      editable={!busy}
                      secureTextEntry={!passwordVisible}
                      placeholder="••••••••"
                      placeholderTextColor={muted}
                      value={password}
                      onChangeText={setPassword}
                      style={styles.input}
                    />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={passwordVisible ? "Hide password" : "Show password"}
                    style={styles.eyeButton}
                    onPress={() => setPasswordVisible(!passwordVisible)}
                  >
                    <Image source={require("../../assets/images/auth/eye.png")} style={styles.eye} />
                    {passwordVisible && <View style={styles.eyeSlash} />}
                  </Pressable>
                </View>
              ) : (
                <View style={styles.passwordSpacer} />
              )}
            </View>

            <Pressable accessibilityRole="button" accessibilityState={{ busy }} disabled={busy} style={styles.primary} onPress={openVerification}>
              <Text style={styles.primaryLabel}>{action}</Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.rule} />
              <Text style={styles.secondaryText}>or continue with</Text>
              <View style={styles.rule} />
            </View>

            <View style={styles.socialButtons}>
              {providers.map((provider) => (
                <Pressable
                  key={provider.name}
                  accessibilityRole="button"
                  disabled={busy}
                  style={styles.social}
                  onPress={() => continueWithProvider(provider)}
                >
                  <View style={styles.socialContent}>
                    <Image source={provider.icon} style={styles.socialIcon} />
                    <Text style={styles.socialLabel}>Continue with {provider.name}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            {authMessage ? (
              <Text accessibilityRole="alert" style={[styles.secondaryText, styles.socialMessage]}>
                {authMessage}
              </Text>
            ) : null}

            <View style={styles.footer}>
              <Text style={styles.secondaryText}>
                {signingUp ? "Already have an account?" : "Don’t have an account?"}
              </Text>
              <Link href={signingUp ? "./sign-in" : "./sign-up"} replace style={styles.link}>
                {signingUp ? "Log in" : "Sign up"}
              </Link>
            </View>
            <View nativeID="clerk-captcha" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        animationType="fade"
        transparent
        visible={verificationOpen}
        onRequestClose={closeVerification}
        onShow={focusCodeInput}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.overlay}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalScroll}
          >
            <View accessibilityViewIsModal style={styles.dialog}>
              <Text accessibilityRole="header" style={styles.dialogTitle}>Check your email</Text>
              <Text style={styles.dialogCopy}>
                You’ve received an email{email.trim() ? ` at ${email.trim()}` : ""}.
                {" "}Enter the 6-digit verification code to continue.
              </Text>
              <View style={styles.codeEntry}>
                <View pointerEvents="none" accessible={false} style={styles.codeSlots}>
                  {Array.from({ length: codeLength }, (_, index) => (
                    <View key={index} style={[styles.codeSlot, index === code.length && styles.activeSlot]}>
                      <Text style={styles.codeDigit}>{code[index]}</Text>
                    </View>
                  ))}
                </View>
                <TextInput
                  ref={codeInput}
                  accessibilityLabel="6-digit verification code"
                  accessibilityState={{ busy }}
                  autoComplete="one-time-code"
                  caretHidden
                  keyboardType="number-pad"
                  inputMode="numeric"
                  style={styles.codeInput}
                  value={code}
                  onChangeText={updateCode}
                />
              </View>
              {codeMessage ? (
                <Text accessibilityRole="alert" style={styles.dialogCopy}>{codeMessage}</Text>
              ) : null}
              <Pressable accessibilityRole="button" disabled={busy} style={styles.cancel} onPress={closeVerification}>
                <Text style={styles.link}>Cancel</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: background },
  scroll: { alignItems: "center", paddingTop: 15, paddingBottom: 12 },
  content: { alignItems: "center" },
  header: { width: "100%", alignItems: "center", paddingTop: 10 },
  back: {
    position: "absolute", top: -12, left: -17, width: 44, height: 44,
    alignItems: "center", justifyContent: "center",
  },
  chevron: {
    width: 12, height: 12, borderLeftWidth: 2.5, borderBottomWidth: 2.5,
    borderColor: ink, borderRadius: 1, transform: [{ rotate: "45deg" }],
  },
  logo: { width: "44%", aspectRatio: 324 / 105 },
  title: { color: ink, fontFamily: "Poppins-Bold", textAlign: "center", marginTop: 11 },
  subtitle: {
    color: muted, fontFamily: "Poppins-Regular", fontSize: 13, textAlign: "center", marginTop: 3,
  },
  flags: { width: "60%", aspectRatio: 435 / 321, marginTop: 9, marginBottom: 16 },
  fields: { width: "98%", gap: 7 },
  field: {
    minHeight: fieldMinHeight, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 5,
    backgroundColor: surface, borderColor: border, borderWidth: 1, borderRadius: 13,
  },
  fieldLabel: { color: muted, fontFamily: "Poppins-Medium", fontSize: 11 },
  input: { color: ink, fontFamily: "Poppins-SemiBold", fontSize: 14, padding: 0, minHeight: 20 },
  passwordField: { flexDirection: "row", alignItems: "center", paddingVertical: 2, paddingRight: 0 },
  passwordSpacer: { minHeight: fieldMinHeight },
  passwordEntry: { flex: 1 },
  eyeButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  eye: { width: 23, aspectRatio: 54 / 37 },
  eyeSlash: {
    position: "absolute", width: 24, height: 2, backgroundColor: ink,
    transform: [{ rotate: "-35deg" }],
  },
  primary: {
    width: "100%", minHeight: 44, marginTop: 12, borderRadius: 15, paddingVertical: 7,
    alignItems: "center", justifyContent: "center", backgroundColor: blue,
  },
  primaryLabel: { color: "#FFFFFF", fontFamily: "Poppins-SemiBold", fontSize: 18 },
  divider: { width: "98%", flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 12 },
  rule: { flex: 1, height: 1, backgroundColor: border },
  secondaryText: { color: muted, fontFamily: "Poppins-Regular", fontSize: 13, textAlign: "center" },
  socialButtons: { width: "100%", gap: 12 },
  social: {
    minHeight: 44, borderRadius: 999, borderWidth: 1, borderColor: border,
    backgroundColor: surface, alignItems: "center", justifyContent: "center", paddingVertical: 4,
  },
  socialContent: { width: "76%", flexDirection: "row", alignItems: "center", gap: 16 },
  socialIcon: { width: 24, height: 24 },
  socialLabel: { flex: 1, color: ink, fontFamily: "Poppins-SemiBold", fontSize: 13 },
  socialMessage: { marginTop: 8 },
  footer: {
    flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center",
    columnGap: 5, marginTop: 10, minHeight: 44,
  },
  link: { color: blue, fontFamily: "Poppins-SemiBold", fontSize: 14, textDecorationLine: "underline" },
  overlay: { flex: 1, backgroundColor: "#08082E66" },
  modalScroll: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  dialog: { width: "100%", maxWidth: 400, borderRadius: 24, backgroundColor: surface, padding: 20, gap: 12 },
  dialogTitle: { color: ink, fontFamily: "Poppins-Bold", fontSize: 22, textAlign: "center" },
  dialogCopy: { color: muted, fontFamily: "Poppins-Regular", fontSize: 14, textAlign: "center" },
  codeEntry: { minHeight: 48, justifyContent: "center" },
  codeSlots: { flexDirection: "row", gap: 6 },
  codeSlot: {
    flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: border, borderRadius: 10, backgroundColor: background,
  },
  activeSlot: { borderColor: blue, borderWidth: 2 },
  codeDigit: { color: ink, fontFamily: "Poppins-SemiBold", fontSize: 20 },
  codeInput: { ...StyleSheet.absoluteFill, color: "transparent", backgroundColor: "transparent" },
  cancel: { minHeight: 44, alignItems: "center", justifyContent: "center" },
});
