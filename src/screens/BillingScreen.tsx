import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, Linking, Alert } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import { api } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

type Props = NativeStackScreenProps<RootStackParamList, "Billing">;

const TIERS = [
  { id: "SILVER", label: "Silver", blurb: "Get started" },
  { id: "GOLD", label: "Gold", blurb: "More matches, faster" },
  { id: "DIAMOND", label: "Diamond", blurb: "Priority listener access" },
  { id: "PLATINUM", label: "Platinum", blurb: "Everything, top priority" },
] as const;

// Opens Stripe Checkout in the system browser rather than embedding a
// WebView — simpler, and avoids the App/Play Store scrutiny that comes with
// in-app web-based payment flows that could be read as bypassing IAP.
// NOTE (Section 10): Apple/Google may still require their own IAP for
// digital-good subscriptions depending on how "Confide tiers" are
// classified — confirm with both stores' guidelines before shipping this
// Stripe-only flow, rather than assuming it's acceptable as-is.
export default function BillingScreen({ navigation }: Props) {
  const { token } = useAuth();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const onChoose = async (tier: (typeof TIERS)[number]["id"]) => {
    if (!token) return;
    setLoadingTier(tier);
    try {
      const { checkoutUrl } = await api.createCheckoutSession(token, tier);
      await Linking.openURL(checkoutUrl);
    } catch {
      Alert.alert("Couldn't start checkout", "Please try again in a moment.");
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose your tier</Text>
      <Text style={styles.hint}>Opens Stripe Checkout in your browser.</Text>

      {TIERS.map((tier) => (
        <Pressable
          key={tier.id}
          style={styles.card}
          onPress={() => onChoose(tier.id)}
          disabled={loadingTier !== null}
        >
          <Text style={styles.cardTitle}>{tier.label}</Text>
          <Text style={styles.cardBlurb}>{tier.blurb}</Text>
          {loadingTier === tier.id && <Text style={styles.loading}>Opening checkout…</Text>}
        </Pressable>
      ))}

      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#151220", padding: 24, gap: 12 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", marginTop: 12 },
  hint: { color: "#a39cb5", fontSize: 13, marginBottom: 8 },
  card: { backgroundColor: "#221e33", borderRadius: 12, padding: 16, gap: 2 },
  cardTitle: { color: "#fff", fontWeight: "700", fontSize: 16 },
  cardBlurb: { color: "#a39cb5", fontSize: 13 },
  loading: { color: "#7c5cff", fontSize: 12, marginTop: 4 },
  back: { alignItems: "center", marginTop: 16 },
  backText: { color: "#a39cb5", fontSize: 14 },
});
