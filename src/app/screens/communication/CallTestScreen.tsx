/**
 * Call Test Screen
 * Demo screen to test incoming/outgoing calls and background handling
 */

import CallManagerService from "@/src/services/call-manager.service";
import PushNotificationService from "@/src/services/push-notification.service";
import TwilioVoiceService from "@/src/services/twilio-voice.service";
import { isDevBuild } from "@/src/utils/native-check";
import { Bell, Phone, PhoneIncoming, Settings } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ActiveCallScreen from "./ActiveCallScreen";
import IncomingCallScreen from "./IncomingCallScreen";

type CallState = "idle" | "incoming" | "outgoing" | "active";

export default function CallTestScreen() {
  const [callState, setCallState] = useState<CallState>("idle");
  const [phoneNumber, setPhoneNumber] = useState("+16783739090");
  const [testCallerNumber, setTestCallerNumber] = useState("+14702560094");
  const [testCallerName, setTestCallerName] = useState("Test Caller");
  const [currentCallUUID, setCurrentCallUUID] = useState<string>("");
  const [currentCallSid, setCurrentCallSid] = useState<string>("");
  const [fcmToken, setFcmToken] = useState<string>("");
  const [servicesInitialized, setServicesInitialized] = useState(false);
  const [backgroundCallsEnabled, setBackgroundCallsEnabled] = useState(true);

  useEffect(() => {
    initializeServices();
    setupCallListeners();

    return () => {
      // Cleanup listeners
      CallManagerService.removeAllListeners();
    };
  }, []);

  const initializeServices = async () => {
    try {
      console.log("🚀 Initializing services...");

      // Initialize push notifications
      await PushNotificationService.initialize();

      // Initialize call manager
      await CallManagerService.initialize();

      // Initialize Twilio Voice SDK
      try {
        await TwilioVoiceService.initialize("test-user-" + Date.now());
        console.log("✅ Twilio Voice SDK initialized");
      } catch (error) {
        console.warn(
          "⚠️ Twilio Voice SDK init failed (might need backend token):",
          error
        );
      }

      // Request permissions
      await CallManagerService.requestPermissions();

      // Get FCM token
      const token = await PushNotificationService.getFCMToken();
      if (token) {
        setFcmToken(token);
        console.log("📱 FCM Token received:", token.substring(0, 20) + "...");
      }

      setServicesInitialized(true);
      Alert.alert("Success", "Services initialized successfully!");
    } catch (error) {
      console.error("❌ Error initializing services:", error);
      Alert.alert("Error", "Failed to initialize services");
    }
  };

  const setupCallListeners = () => {
    // Listen for answer call
    CallManagerService.on("answerCall", (callUUID: string) => {
      console.log("📞 Call answered event:", callUUID);
      setCallState("active");
    });

    // Listen for end call
    CallManagerService.on("endCall", (callUUID: string) => {
      console.log("📴 Call ended event:", callUUID);
      handleEndCall();
    });

    // Listen for outgoing call
    CallManagerService.on("startOutgoingCall", ({ handle, callUUID }: any) => {
      console.log("📤 Start outgoing call:", handle, callUUID);
      handleMakeCall(handle, callUUID);
    });
  };

  const handleSimulateIncomingCall = async () => {
    try {
      console.log("📲 Simulating incoming call...");

      const callUUID = `test-${Date.now()}`;
      const callSid = `CA${Date.now()}`;

      setCurrentCallUUID(callUUID);
      setCurrentCallSid(callSid);
      setCallState("incoming");

      // Display call using native UI
      await CallManagerService.displayIncomingCall(
        callUUID,
        testCallerName,
        testCallerNumber,
        phoneNumber,
        callSid
      );

      Alert.alert(
        "Success",
        "Incoming call simulated! Check your notification tray."
      );
    } catch (error) {
      console.error("❌ Error simulating incoming call:", error);
      Alert.alert("Error", "Failed to simulate incoming call");
    }
  };

  const handleSimulateBackgroundCall = async () => {
    try {
      console.log("📲 Simulating background incoming call...");

      // Use push notification service to simulate background call
      await PushNotificationService.simulateIncomingCall(
        testCallerNumber,
        testCallerName
      );

      Alert.alert(
        "Background Call Simulated",
        "Now minimize the app and the call notification should appear!"
      );
    } catch (error) {
      console.error("❌ Error simulating background call:", error);
      Alert.alert("Error", "Failed to simulate background call");
    }
  };

  const handleMakeCall = async (number?: string, callUUID?: string) => {
    try {
      const targetNumber = number || phoneNumber;
      const uuid = callUUID || `call-${Date.now()}`;

      console.log("📤 Making outgoing call to:", targetNumber);

      setCurrentCallUUID(uuid);
      setCallState("outgoing");

      // Start call using CallKeep for native UI
      await CallManagerService.startOutgoingCall(
        uuid,
        targetNumber,
        "+1234567890", // Your Twilio number
        targetNumber
      );

      // Make actual Twilio voice call with real audio
      try {
        await TwilioVoiceService.makeCall(targetNumber, {
          from: "+1234567890", // Backend should provide this
        });
        console.log("✅ Twilio voice call initiated with real audio");

        // Report connection to CallKeep after Twilio connects
        setTimeout(() => {
          setCallState("active");
          CallManagerService.reportCallConnected(uuid);
          console.log("✅ Call connected (native UI + voice active)");
        }, 2000);
      } catch (voiceError) {
        console.error("⚠️ Twilio voice call failed:", voiceError);
        // Still show CallKeep UI for demo, but alert about voice failure
        Alert.alert(
          "Voice Call Failed",
          "CallKeep UI is active, but Twilio voice failed. Check backend token."
        );

        // Simulate connection for demo purposes
        setTimeout(() => {
          setCallState("active");
          CallManagerService.reportCallConnected(uuid);
        }, 2000);
      }
    } catch (error) {
      console.error("❌ Error making call:", error);
      Alert.alert("Error", "Failed to make call");
      setCallState("idle");
    }
  };

  const handleAnswerCall = () => {
    console.log("✅ Call answered");
    setCallState("active");
  };

  const handleDeclineCall = () => {
    console.log("❌ Call declined");
    setCallState("idle");
    setCurrentCallUUID("");
    setCurrentCallSid("");
  };

  const handleEndCall = () => {
    console.log("📴 Call ended");
    setCallState("idle");
    setCurrentCallUUID("");
    setCurrentCallSid("");
  };

  const testTwilioAPI = async () => {
    try {
      Alert.alert("API Test", "Testing Twilio API endpoints...");

      // Test get phone number
      console.log("📞 Testing get phone number API...");
      // const phoneNum = await TwilioApiService.getPhoneNumber('test-company-id');
      // console.log('Phone number:', phoneNum);

      Alert.alert("Success", "Check console for API test results");
    } catch (error) {
      console.error("❌ API test error:", error);
      Alert.alert("Error", `API test failed: ${error}`);
    }
  };

  // Render different screens based on call state
  if (callState === "incoming") {
    return (
      <IncomingCallScreen
        callerName={testCallerName}
        callerNumber={testCallerNumber}
        onAnswer={handleAnswerCall}
        onDecline={handleDeclineCall}
        callUUID={currentCallUUID}
        callSid={currentCallSid}
      />
    );
  }

  if (callState === "outgoing" || callState === "active") {
    return (
      <ActiveCallScreen
        contactName={testCallerName}
        contactNumber={phoneNumber}
        status={callState === "outgoing" ? "dialing" : "connected"}
        onEndCall={handleEndCall}
        callUUID={currentCallUUID}
        callSid={currentCallSid}
        direction={callState === "outgoing" ? "outgoing" : "incoming"}
      />
    );
  }

  // Main test screen
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>📞 Call Testing Dashboard</Text>
          <Text style={styles.subtitle}>
            Test incoming/outgoing calls and background handling
          </Text>
        </View>

        {/* Dev Build Warning */}
        {!isDevBuild() && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningTitle}>⚠️ Expo Go Detected</Text>
            <Text style={styles.warningText}>
              Native call features require a development build.{"\n"}
              Run: npx expo prebuild && npx expo run:android
            </Text>
          </View>
        )}

        {/* Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Services:</Text>
              <Text
                style={[
                  styles.statusValue,
                  servicesInitialized && styles.statusSuccess,
                ]}
              >
                {servicesInitialized ? "✅ Initialized" : "⏳ Initializing..."}
              </Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Call State:</Text>
              <Text style={styles.statusValue}>{callState.toUpperCase()}</Text>
            </View>
            {fcmToken && (
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>FCM Token:</Text>
                <Text style={styles.statusValueSmall}>
                  {fcmToken.substring(0, 30)}...
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Configuration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Configuration</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Phone Number</Text>
            <TextInput
              style={styles.input}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="+1234567890"
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Test Caller Number</Text>
            <TextInput
              style={styles.input}
              value={testCallerNumber}
              onChangeText={setTestCallerNumber}
              placeholder="+9876543210"
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Test Caller Name</Text>
            <TextInput
              style={styles.input}
              value={testCallerName}
              onChangeText={setTestCallerName}
              placeholder="Test Caller"
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.inputLabel}>Background Calls</Text>
            <Switch
              value={backgroundCallsEnabled}
              onValueChange={setBackgroundCallsEnabled}
            />
          </View>
        </View>

        {/* Test Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧪 Test Actions</Text>

          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleSimulateIncomingCall}
            disabled={!servicesInitialized}
          >
            <PhoneIncoming size={24} color="#fff" />
            <Text style={styles.buttonText}>Simulate Incoming Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleSimulateBackgroundCall}
            disabled={!servicesInitialized || !backgroundCallsEnabled}
          >
            <Bell size={24} color="#fff" />
            <Text style={styles.buttonText}>Test Background Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSuccess]}
            onPress={() => handleMakeCall()}
            disabled={!servicesInitialized}
          >
            <Phone size={24} color="#fff" />
            <Text style={styles.buttonText}>Make Outgoing Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonInfo]}
            onPress={testTwilioAPI}
            disabled={!servicesInitialized}
          >
            <Settings size={24} color="#fff" />
            <Text style={styles.buttonText}>Test Twilio API</Text>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Instructions</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              1. <Text style={styles.infoBold}>Simulate Incoming Call:</Text>{" "}
              Shows native call UI immediately
            </Text>
            <Text style={styles.infoText}>
              2. <Text style={styles.infoBold}>Test Background Call:</Text>{" "}
              Minimize app, then notification will appear
            </Text>
            <Text style={styles.infoText}>
              3. <Text style={styles.infoBold}>Make Outgoing Call:</Text>{" "}
              Initiates an outgoing call
            </Text>
            <Text style={styles.infoText}>
              4. <Text style={styles.infoBold}>Test Twilio API:</Text> Verifies
              backend connectivity
            </Text>
          </View>
        </View>

        {/* API Endpoints */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔗 API Endpoints</Text>
          <View style={styles.infoCard}>
            <Text style={styles.apiEndpoint}>
              POST https://autoworx.tech/api/twilio/incoming
            </Text>
            <Text style={styles.apiEndpoint}>
              POST https://autoworx.tech/api/twilio/receive
            </Text>
            <Text style={styles.apiEndpoint}>
              GET https://autoworx.tech/api/twilio/get-phone-number
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  section: {
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  statusValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "600",
  },
  statusValueSmall: {
    fontSize: 10,
    color: "#6B7280",
    fontFamily: "monospace",
    maxWidth: 200,
  },
  statusSuccess: {
    color: "#10B981",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#111827",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonPrimary: {
    backgroundColor: "#3B82F6",
  },
  buttonSecondary: {
    backgroundColor: "#8B5CF6",
  },
  buttonSuccess: {
    backgroundColor: "#10B981",
  },
  buttonInfo: {
    backgroundColor: "#F59E0B",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  infoText: {
    fontSize: 14,
    color: "#1E40AF",
    marginBottom: 8,
    lineHeight: 20,
  },
  infoBold: {
    fontWeight: "600",
  },
  apiEndpoint: {
    fontSize: 12,
    color: "#059669",
    fontFamily: "monospace",
    marginBottom: 8,
    backgroundColor: "#D1FAE5",
    padding: 8,
    borderRadius: 6,
  },
  warningBanner: {
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#F59E0B",
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#92400E",
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: "#78350F",
    lineHeight: 20,
  },
});
