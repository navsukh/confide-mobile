import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import { api, ApiError } from "@/api/client";

type Props = NativeStackScreenProps<RootStackParamList, "Signup">;

// Section 9.2's noted limitation applies here too: this DOB field is
// self-attested, not verified against an ID. The backend enforces the 18+
// floor server-side regardless of what this form allows through.
export default function SignupScreen({ navigation }: Props) {
  const [displayHandle, setDisplayHandle] = useState("");
  const [dob, setDob] = useState(""); // YYYY-MM-DD
  const [phoneE164, setPhoneE164] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!displayHandle || !dob || !phoneE164) {
      Alert.alert("Missing info", "Please fill in a handle, date of birth, and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await api.signup({ displayHandle, dob, phoneE164 });
      navigation.navigate("VerifyOtp", { phoneE164 });
    } catch (err) {
      if (err instanceof ApiError && err.body && (err.body as any).error === "must_be_18_or_older") {
        Alert.alert("Age requirement", "You must be 18 or older to use Confide.");
      } else if (err instanceof ApiError && (err.body as any).error === "phone_already_registered") {
        Alert.alert("Already registered", "That phone number is already registered — try logging in instead.");
      } else {
        Alert.alert("Something went wrong", "Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create your anonymous profile</Text>
      <Text style={styles.hint}>Your handle is never your real name — pick anything.</Text>

      <TextInput
        style={styles.input}
        placeholder="Display handle"
        placeholderTextColor="#8a8598"
        value={displayHandle}
        onChangeText={setDisplayHandle}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Date of birth (YYYY-MM-DD)"
        placeholderTextColor="#8a8598"
        value={dob}
        onChangeText={setDob}
        keyboardType="numbers-and-punctuation"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone number (+1...)"
        placeholderTextColor="#8a8598"
        value={phoneE164}
        onChangeText={setPhoneE164}
        keyboardType="phone-pad"
      />

      <Pressable style={styles.button} onPress={onSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? "Sending code…" : "Continue"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#151220", padding: 24, justifyContent: "center", gap: 12 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700" },
  hint: { color: "#a39cb5", fontSize: 14, marginBottom: 12 },
  input: {
    backgroundColor: "#221e33",
    color: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#7c5cff",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
