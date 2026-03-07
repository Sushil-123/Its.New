import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import COLORS from "@/constants/colors";
import { useApp } from "@/context/AppContext";

type Step = "welcome" | "profile" | "relationship" | "invite" | "done";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding, generateInviteCode, pairWithCode, state } = useApp();

  const [step, setStep] = useState<Step>("welcome");
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [birthday, setBirthday] = useState("");
  const [bio, setBio] = useState("");
  const [relationshipStart, setRelationshipStart] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [pairMode, setPairMode] = useState<"generate" | "enter" | null>(null);
  const [error, setError] = useState("");
  const [isPaired, setIsPaired] = useState(false);

  const slideX = useSharedValue(0);
  const fadeIn = useSharedValue(1);

  const goNext = (nextStep: Step) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fadeIn.value = withTiming(0, { duration: 200 }, () => {
      // this callback runs on the UI/worklet thread, so any JS
      // functions we call must be sent back to the JS context via
      // `runOnJS`.  Passing `setStep` directly makes Reanimated
      // serialize it into an object, which results in the runtime
      // error you saw when the worklet tried to execute it.
      slideX.value = -50;
      runOnJS(setStep)(nextStep);
      slideX.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
      fadeIn.value = withTiming(1, { duration: 300 });
    });
  };

  const stepStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
    transform: [{ translateX: slideX.value }],
  }));

  const handleCompleteProfile = () => {
    if (!name.trim()) { setError("Please enter your name"); return; }
    setError("");
    goNext("relationship");
  };

  const handleCompleteRelationship = () => {
    completeOnboarding(name, nickname, birthday, bio, relationshipStart);
    goNext("invite");
  };

  const handleGenerateCode = () => {
    const code = generateInviteCode();
    setGeneratedCode(code);
    setPairMode("generate");
  };

  const handlePairCode = () => {
    if (inviteCode.length !== 8) { setError("Please enter an 8-character code"); return; }
    const success = pairWithCode(inviteCode.toUpperCase());
    if (success) {
      setIsPaired(true);
      setError("");
      goNext("done");
    } else {
      setError("Invalid code. Please try again.");
    }
  };

  const handleSkipPairing = () => {
    goNext("done");
  };

  const handleFinish = () => {
    router.replace("/(tabs)");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={["#0A0E1A", "#0D1830", "#0A0E1A"]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.content, stepStyle]}>
            {step === "welcome" && (
              <WelcomeStep onNext={() => goNext("profile")} />
            )}

            {step === "profile" && (
              <ProfileStep
                name={name} setName={setName}
                nickname={nickname} setNickname={setNickname}
                birthday={birthday} setBirthday={setBirthday}
                bio={bio} setBio={setBio}
                error={error}
                onNext={handleCompleteProfile}
              />
            )}

            {step === "relationship" && (
              <RelationshipStep
                relationshipStart={relationshipStart}
                setRelationshipStart={setRelationshipStart}
                onNext={handleCompleteRelationship}
                onSkip={() => { completeOnboarding(name, nickname, birthday, bio, ""); goNext("invite"); }}
              />
            )}

            {step === "invite" && (
              <InviteStep
                pairMode={pairMode}
                generatedCode={generatedCode}
                inviteCode={inviteCode}
                setInviteCode={setInviteCode}
                error={error}
                onGenerate={handleGenerateCode}
                onEnter={() => setPairMode("enter")}
                onPair={handlePairCode}
                onSkip={handleSkipPairing}
                onDoneGenerate={() => goNext("done")}
              />
            )}

            {step === "done" && (
              <DoneStep isPaired={isPaired} partnerName={state.partnerProfile?.name} onFinish={handleFinish} />
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function WelcomeStep({ onNext }: { onNext: () => void }) {
  const entryOpacity = useSharedValue(0);
  React.useEffect(() => {
    entryOpacity.value = withTiming(1, { duration: 800 });
  }, [entryOpacity]);
  const entryStyle = useAnimatedStyle(() => ({ opacity: entryOpacity.value }));

  return (
    <Animated.View style={[styles.stepContainer, entryStyle]}>
      <View style={styles.logoMark}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.heartIcon}>
          <Ionicons name="heart" size={40} color="#fff" />
        </LinearGradient>
      </View>
      <Text style={styles.welcomeTitle}>JeLih</Text>
      <Text style={styles.welcomeSubtitle}>Your private space{"\n"}for two hearts</Text>
      <Text style={styles.welcomeDesc}>
        A secure, intimate space for you and your partner. Share messages, memories, and moods — just the two of you.
      </Text>
      <Pressable style={styles.primaryBtn} onPress={onNext}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
          <Text style={styles.primaryBtnText}>Begin</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function ProfileStep({ name, setName, nickname, setNickname, birthday, setBirthday, bio, setBio, error, onNext }: any) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>About You</Text>
      <Text style={styles.stepSubtitle}>Let your partner know who you are</Text>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Your Name *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Your real name"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="words"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Nickname</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="What your partner calls you"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Birthday</Text>
        <TextInput
          style={styles.input}
          value={birthday}
          onChangeText={setBirthday}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>About Me</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={bio}
          onChangeText={setBio}
          placeholder="Share a little about yourself..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          numberOfLines={3}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable style={styles.primaryBtn} onPress={onNext}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
          <Text style={styles.primaryBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

function RelationshipStep({ relationshipStart, setRelationshipStart, onNext, onSkip }: any) {
  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconWrap}>
        <Ionicons name="calendar" size={48} color={COLORS.accent} />
      </View>
      <Text style={styles.stepTitle}>Your Story</Text>
      <Text style={styles.stepSubtitle}>When did your relationship begin?</Text>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Relationship Start Date</Text>
        <TextInput
          style={styles.input}
          value={relationshipStart}
          onChangeText={setRelationshipStart}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="numeric"
        />
        <Text style={styles.hint}>Used to track your days together</Text>
      </View>

      <Pressable style={styles.primaryBtn} onPress={onNext}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
          <Text style={styles.primaryBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </Pressable>

      <Pressable style={styles.skipBtn} onPress={onSkip}>
        <Text style={styles.skipText}>Skip for now</Text>
      </Pressable>
    </View>
  );
}

function InviteStep({ pairMode, generatedCode, inviteCode, setInviteCode, error, onGenerate, onEnter, onPair, onSkip, onDoneGenerate }: any) {
  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconWrap}>
        <Ionicons name="link" size={48} color={COLORS.accent} />
      </View>
      <Text style={styles.stepTitle}>Connect with Your Partner</Text>
      <Text style={styles.stepSubtitle}>Share an invite code or enter theirs</Text>

      {pairMode === null && (
        <>
          <Pressable style={styles.optionCard} onPress={onGenerate}>
            <Ionicons name="qr-code" size={28} color={COLORS.accent} />
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Generate Code</Text>
              <Text style={styles.optionDesc}>Share with your partner</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </Pressable>

          <Pressable style={styles.optionCard} onPress={onEnter}>
            <Ionicons name="key" size={28} color={COLORS.accentSoft} />
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Enter Code</Text>
              <Text style={styles.optionDesc}>Use your partner&apos;s invite code</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </Pressable>

          <Pressable style={styles.skipBtn} onPress={onSkip}>
            <Text style={styles.skipText}>Set up later</Text>
          </Pressable>
        </>
      )}

      {pairMode === "generate" && (
        <>
          <View style={styles.codeDisplay}>
            <Text style={styles.codeLabel}>Your Invite Code</Text>
            <Text style={styles.codeValue}>{generatedCode}</Text>
            <Text style={styles.codeHint}>Share this with your partner</Text>
          </View>
          <Pressable style={styles.primaryBtn} onPress={onDoneGenerate}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
              <Text style={styles.primaryBtnText}>Done</Text>
              <Ionicons name="checkmark" size={20} color="#fff" />
            </LinearGradient>
          </Pressable>
        </>
      )}

      {pairMode === "enter" && (
        <>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Partner&apos;s Code</Text>
            <TextInput
              style={[styles.input, styles.codeInput]}
              value={inviteCode}
              onChangeText={(t) => setInviteCode(t.toUpperCase())}
              placeholder="8-character code"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="characters"
              maxLength={8}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable style={styles.primaryBtn} onPress={onPair}>
            <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
              <Text style={styles.primaryBtnText}>Pair</Text>
              <Ionicons name="heart" size={20} color="#fff" />
            </LinearGradient>
          </Pressable>
        </>
      )}
    </View>
  );
}

function DoneStep({ isPaired, partnerName, onFinish }: any) {
  const scale = useSharedValue(0);
  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 12 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [scale]);
  const doneStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.stepContainer}>
      <Animated.View style={[styles.successCircle, doneStyle]}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.successGrad}>
          <Ionicons name="heart" size={52} color="#fff" />
        </LinearGradient>
      </Animated.View>

      <Text style={styles.stepTitle}>
        {isPaired ? `Connected!` : "All Set!"}
      </Text>
      <Text style={styles.welcomeDesc}>
        {isPaired
          ? `You're now connected with ${partnerName}. JeLih is ready for you both.`
          : "Your private space is ready. Connect with your partner whenever you're both ready."}
      </Text>

      <Pressable style={styles.primaryBtn} onPress={onFinish}>
        <LinearGradient colors={[COLORS.accent, "#C9274D"]} style={styles.btnGrad}>
          <Text style={styles.primaryBtnText}>Open JeLih</Text>
          <Ionicons name="heart" size={20} color="#fff" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24 },
  content: { flex: 1, justifyContent: "center" },
  stepContainer: { alignItems: "center", gap: 20 },
  logoMark: { marginBottom: 8 },
  heartIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrap: { marginBottom: 4 },
  welcomeTitle: {
    fontSize: 48,
    fontFamily: "Inter_700Bold",
    color: COLORS.text,
    letterSpacing: 3,
  },
  welcomeSubtitle: {
    fontSize: 22,
    fontFamily: "Inter_500Medium",
    color: COLORS.accentSoft,
    textAlign: "center",
    lineHeight: 32,
  },
  welcomeDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  stepTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: COLORS.text,
    textAlign: "center",
  },
  stepSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  fieldGroup: { width: "100%", gap: 8 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: COLORS.text,
  },
  textarea: { height: 90, textAlignVertical: "top" },
  codeInput: {
    textAlign: "center",
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  hint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
  },
  primaryBtn: { width: "100%", marginTop: 8 },
  btnGrad: {
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  skipBtn: { paddingVertical: 12 },
  skipText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: COLORS.textMuted,
    textAlign: "center",
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#FF6B6B",
    textAlign: "center",
  },
  optionCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  optionText: { flex: 1 },
  optionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.text,
  },
  optionDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  codeDisplay: {
    width: "100%",
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  codeLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  codeValue: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: COLORS.accent,
    letterSpacing: 6,
  },
  codeHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: COLORS.textMuted,
  },
  successCircle: { marginBottom: 8 },
  successGrad: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
  },
});
