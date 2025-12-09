/**
 * Simple Twilio Call Example
 * Shows basic usage of Twilio Voice SDK
 */

import { isNativeModuleAvailable } from "@/src/utils/native-check";
import { Phone, PhoneOff } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Lazy load Voice SDK
let Voice: any = null;
if (isNativeModuleAvailable("twilio")) {
  Voice = require("@twilio/voice-react-native-sdk").Voice;
}

export default function SimpleTwilioExample() {
  const [phoneNumber, setPhoneNumber] = useState("+16783739090");
  const [accessToken, setAccessToken] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [sdkAvailable, setSdkAvailable] = useState(false);
  const [voice, setVoice] = useState<any>(null);

  useEffect(() => {
    if (Voice) {
      try {
        const voiceInstance = new Voice();
        setVoice(voiceInstance);
        setSdkAvailable(true);
        console.log("✅ Voice SDK instance created successfully");
      } catch (error) {
        console.error("❌ Failed to create Voice instance:", error);
        setSdkAvailable(false);
        setVoice(null);
      }
    } else {
      setSdkAvailable(false);
      console.warn("⚠️ Voice SDK module not found");
    }
  }, []);

  // Step 1: Get access token from your backend
  const fetchAccessToken = async () => {
    try {
      // TODO: Replace with your backend URL
      const response = await fetch(
        "https://dev.autoworx.tech/api/twilio/token",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identity: "user123" }),
        }
      );
      const data = await response.json();
      console.log("🚀 ~ fetchAccessToken ~ data:", data);
      setAccessToken(data.token);
      Alert.alert("Success", "Access token received");
    } catch (error) {
      Alert.alert("Error", "Failed to get access token");
      console.error(error);
    }
  };

  // Step 2: Register for incoming calls
  const handleRegister = async () => {
    if (!sdkAvailable || !voice) {
      Alert.alert(
        "SDK Not Available",
        "Twilio Voice SDK requires a development build.\n\nRun:\nnpx expo prebuild\nnpx expo run:android"
      );
      return;
    }

    if (!accessToken) {
      Alert.alert("Error", "Get access token first");
      return;
    }

    try {
      console.log("🚀 ~ handleRegister ~ accessToken:", accessToken);
      console.log("🚀 ~ handleRegister ~ voice object:", voice);
      console.log(
        "🚀 ~ handleRegister ~ voice.register type:",
        typeof voice.register
      );

      // Check if the native module is actually linked
      if (!voice.register || typeof voice.register !== "function") {
        throw new Error(
          "Native module not properly linked. Running in Expo Go? Need: npx expo run:android"
        );
      }

      await voice.register(accessToken);
      setIsRegistered(true);
      Alert.alert("Success", "Registered for incoming calls");
    } catch (error) {
      console.log("🚀 ~ handleRegister ~ error:", error);

      // Check if it's the native module error
      if (error.message && error.message.includes("voice_register")) {
        Alert.alert(
          "Native Module Error",
          "The Twilio native module is not linked.\n\nYou must build and run as a development build:\n\n1. npx expo prebuild\n2. npx expo run:android\n\nExpo Go cannot run native modules."
        );
      } else {
        Alert.alert("Error", "Registration failed: " + error.message);
      }
    }
  };

  // Step 3: Make outgoing call
  const handleMakeCall = async () => {
    if (!sdkAvailable || !voice) {
      Alert.alert(
        "SDK Not Available",
        "Twilio Voice SDK requires a development build.\n\nRun:\nnpx expo prebuild\nnpx expo run:android"
      );
      return;
    }

    if (!accessToken) {
      Alert.alert("Error", "Get access token first");
      return;
    }

    if (!phoneNumber) {
      Alert.alert("Error", "Enter phone number");
      return;
    }

    try {
      await voice.connect(accessToken, {
        To: phoneNumber,
      });
      setIsInCall(true);
      Alert.alert("Success", "Calling...");
    } catch (error) {
      Alert.alert("Error", "Call failed");
    }
  };

  // Hang up call
  const handleHangup = () => {
    voice.disconnect();
    setIsInCall(false);
  };

  // Accept incoming call
  const handleAccept = () => {
    voice.acceptCall();
    setIsInCall(true);
  };

  // Reject incoming call
  const handleReject = () => {
    voice.rejectCall();
  };

  // Mute toggle
  const handleMute = () => {
    const callInfo = voice.getCallInfo();
    if (callInfo) {
      voice.setMuted(!callInfo.isMuted);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>📞 Simple Twilio Example</Text>

        {/* Warning Banner */}
        {!sdkAvailable && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningTitle}>
              ⚠️ Development Build Required
            </Text>
            <Text style={styles.warningText}>
              Twilio Voice SDK requires native modules.{"\n"}
              {"\n"}
              Run these commands:{"\n"}
              1. npx expo prebuild{"\n"}
              2. npx expo run:android
            </Text>
          </View>
        )}

        {sdkAvailable && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerTitle}>ℹ️ Important</Text>
            <Text style={styles.infoBannerText}>
              Even if the SDK loads, native modules only work in development
              builds.
              {"\n\n"}
              If you see "voice_register null" errors, you're still in Expo Go.
              {"\n\n"}
              Build commands:{"\n"}• npx expo prebuild{"\n"}• npx expo
              run:android
            </Text>
          </View>
        )}

        {/* Step 1: Get Token */}
        <View style={styles.section}>
          <Text style={styles.label}>Step 1: Get Access Token</Text>
          <TouchableOpacity style={styles.button} onPress={fetchAccessToken}>
            <Text style={styles.buttonText}>Get Token from Backend</Text>
          </TouchableOpacity>
          {accessToken && (
            <Text style={styles.tokenText}>
              Token: {accessToken.substring(0, 20)}...
            </Text>
          )}
        </View>

        {/* Step 2: Register */}
        <View style={styles.section}>
          <Text style={styles.label}>Step 2: Register for Calls</Text>
          <TouchableOpacity
            style={[styles.button, isRegistered && styles.buttonSuccess]}
            onPress={handleRegister}
            disabled={!accessToken}
          >
            <Text style={styles.buttonText}>
              {isRegistered ? "✅ Registered" : "Register"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Step 3: Make Call */}
        <View style={styles.section}>
          <Text style={styles.label}>Step 3: Make Call</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          {!isInCall ? (
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={handleMakeCall}
              disabled={!accessToken}
            >
              <Phone size={20} color="#fff" />
              <Text style={styles.buttonText}>Call</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.buttonDanger]}
              onPress={handleHangup}
            >
              <PhoneOff size={20} color="#fff" />
              <Text style={styles.buttonText}>Hang Up</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Controls */}
        {isInCall && (
          <View style={styles.section}>
            <Text style={styles.label}>Call Controls</Text>
            <TouchableOpacity style={styles.button} onPress={handleMute}>
              <Text style={styles.buttonText}>Toggle Mute</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📝 Instructions</Text>
          <Text style={styles.infoText}>
            1. Get access token from your backend{"\n"}
            2. Register to receive incoming calls{"\n"}
            3. Enter a number and call{"\n"}
            {"\n"}
            Backend needs to return:{"\n"}
            {`{ "token": "<AccessToken>" }`}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  section: {
    marginBottom: 25,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#6366f1",
    padding: 15,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  buttonPrimary: {
    backgroundColor: "#10b981",
  },
  buttonSuccess: {
    backgroundColor: "#059669",
  },
  buttonDanger: {
    backgroundColor: "#ef4444",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  tokenText: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontFamily: "monospace",
  },
  infoBox: {
    backgroundColor: "#dbeafe",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#93c5fd",
    marginTop: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#1e40af",
  },
  infoText: {
    fontSize: 14,
    color: "#1e40af",
    lineHeight: 20,
  },
  warningBanner: {
    backgroundColor: "#fef3c7",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#f59e0b",
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#92400e",
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: "#78350f",
    lineHeight: 22,
  },
  infoBanner: {
    backgroundColor: "#dbeafe",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#3b82f6",
  },
  infoBannerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e40af",
    marginBottom: 8,
  },
  infoBannerText: {
    fontSize: 14,
    color: "#1e3a8a",
    lineHeight: 22,
  },
  successBanner: {
    backgroundColor: "#d1fae5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#10b981",
  },
  successText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#065f46",
    textAlign: "center",
  },
});
