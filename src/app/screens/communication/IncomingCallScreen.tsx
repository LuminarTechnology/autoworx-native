import React, { useEffect, useRef } from "react";

import CallManagerService from "@/src/services/call-manager.service";
import TwilioVoiceService from "@/src/services/twilio-voice.service";
import { styles } from "@/src/style/communication.style";
import { Phone, PhoneOff, User } from "lucide-react-native";
import {
  Alert,
  Animated,
  ImageBackground,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type IncomingCallScreenProps = {
  callerName: string;
  callerNumber: string;
  onAnswer: () => void;
  onDecline: () => void;
  callUUID?: string;
  callSid?: string;
};
const IncomingCallScreen = ({
  callerName,
  callerNumber,
  onAnswer,
  onDecline,
  callUUID,
  callSid,
}: IncomingCallScreenProps) => {
  // Simple pulse animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const handleAnswer = async () => {
    try {
      console.log("📞 Answering call:", callUUID);

      // Accept Twilio voice call for real audio
      try {
        await TwilioVoiceService.acceptCall();
        console.log("✅ Twilio voice call accepted");
      } catch (voiceError) {
        console.warn("⚠️ Twilio voice accept failed:", voiceError);
      }

      // Update native CallKeep UI
      if (callUUID) {
        await CallManagerService.reportCallConnected(callUUID);
      }

      onAnswer();
    } catch (error) {
      console.error("Error answering call:", error);
      Alert.alert("Error", "Failed to answer call");
    }
  };

  const handleDecline = async () => {
    try {
      console.log("📴 Declining call:", callUUID);

      // Reject Twilio voice call
      try {
        await TwilioVoiceService.rejectCall();
        console.log("✅ Twilio voice call rejected");
      } catch (voiceError) {
        console.warn("⚠️ Twilio voice reject failed:", voiceError);
      }

      // Update native CallKeep UI
      if (callUUID) {
        await CallManagerService.reportCallEnded(callUUID, 2);
      }

      onDecline();
    } catch (error) {
      console.error("Error declining call:", error);
      Alert.alert("Error", "Failed to decline call");
    }
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1554151228-14d9def656ec?q=80&w=1000&auto=format&fit=crop",
      }}
      style={styles.backgroundImage}
      blurRadius={10} // Native blur effect
    >
      <View style={styles.darkOverlay} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.incomingContent}>
          <View style={styles.callerInfo}>
            <View style={styles.largeAvatar}>
              <User size={50} color="#D1D5DB" />
            </View>
            <Text style={styles.callerName}>{callerName}</Text>
            <Text style={styles.callerNumber}>{callerNumber}</Text>
            <Text style={styles.callLabel}>Mobile</Text>
          </View>

          <View style={styles.incomingActions}>
            <View style={styles.incomingOptionsRow}>
              <Text style={styles.optionText}>Remind Me</Text>
              <Text style={styles.optionText}>Message</Text>
            </View>

            <View style={styles.incomingButtonsRow}>
              <View style={styles.actionLabelContainer}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <TouchableOpacity
                    onPress={handleDecline}
                    style={[
                      styles.largeCircleButton,
                      { backgroundColor: "#EF4444" },
                    ]}
                  >
                    <PhoneOff size={36} color="#FFFFFF" />
                  </TouchableOpacity>
                </Animated.View>
                <Text style={styles.actionLabel}>Decline</Text>
              </View>

              <View style={styles.actionLabelContainer}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <TouchableOpacity
                    onPress={handleAnswer}
                    style={[
                      styles.largeCircleButton,
                      { backgroundColor: "#22C55E" },
                    ]}
                  >
                    <Phone size={36} color="#FFFFFF" />
                  </TouchableOpacity>
                </Animated.View>
                <Text style={styles.actionLabel}>Accept</Text>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default IncomingCallScreen;
