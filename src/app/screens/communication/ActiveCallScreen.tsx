import ButtonCircle from "@/src/components/communication/ButtonCircle";
import CallManagerService from "@/src/services/call-manager.service";
import TwilioVoiceService from "@/src/services/twilio-voice.service";
import { styles } from "@/src/style/communication.style";
import {
  Grid3x3,
  MicOff,
  PhoneIncoming,
  PhoneOff,
  User,
  Video,
  Volume2,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ActiveCallScreenProps = {
  contactName?: string;
  contactNumber: string;
  status: "dialing" | "connected" | "ending";
  onEndCall: () => void;
  callUUID?: string;
  callSid?: string;
  direction?: "incoming" | "outgoing";
};

const ActiveCallScreen = ({
  contactName,
  contactNumber,
  status,
  onEndCall,
  callUUID,
  callSid,
  direction = "outgoing",
}: ActiveCallScreenProps) => {
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isKeypadOpen, setIsKeypadOpen] = useState(false);
  const [callStatus, setCallStatus] = useState(status);

  useEffect(() => {
    // Initialize CallManager
    CallManagerService.initialize();

    // Listen for CallManager events
    const handleAnswerCall = (uuid: string) => {
      if (uuid === callUUID) {
        console.log("📞 Call answered:", uuid);
        setCallStatus("connected");
        if (callUUID) {
          CallManagerService.reportCallConnected(callUUID);
        }
      }
    };

    const handleEndCall = (uuid: string) => {
      if (uuid === callUUID) {
        console.log("📴 Call ended:", uuid);
        setCallStatus("ending");
        onEndCall();
      }
    };

    CallManagerService.on("answerCall", handleAnswerCall);
    CallManagerService.on("endCall", handleEndCall);

    // Listen for Twilio Voice SDK events
    const handleCallConnected = () => {
      console.log("✅ Twilio voice call connected");
      setCallStatus("connected");
    };

    const handleCallDisconnected = (reason: string) => {
      console.log("📴 Twilio voice call disconnected:", reason);
      setCallStatus("ending");
      onEndCall();
    };

    const handleCallRinging = () => {
      console.log("📞 Twilio voice call ringing");
      setCallStatus("ringing");
    };

    TwilioVoiceService.on("callConnected", handleCallConnected);
    TwilioVoiceService.on("callDisconnected", handleCallDisconnected);
    TwilioVoiceService.on("callRinging", handleCallRinging);

    // Report call as active if it's connected
    if (callStatus === "connected" && callUUID) {
      CallManagerService.reportCallConnected(callUUID);
    }

    return () => {
      CallManagerService.off("answerCall", handleAnswerCall);
      CallManagerService.off("endCall", handleEndCall);
      TwilioVoiceService.off("callConnected", handleCallConnected);
      TwilioVoiceService.off("callDisconnected", handleCallDisconnected);
      TwilioVoiceService.off("callRinging", handleCallRinging);
    };
  }, [callUUID]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callStatus === "connected") {
      timer = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [callStatus]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleEndCall = async () => {
    try {
      setCallStatus("ending");

      // Disconnect Twilio voice call
      try {
        await TwilioVoiceService.disconnectCall();
        console.log("✅ Twilio voice call disconnected");
      } catch (voiceError) {
        console.warn("⚠️ Twilio voice disconnect failed:", voiceError);
      }

      // End call via CallKeep
      if (callUUID) {
        await CallManagerService.endCall(callUUID);
      }

      // Notify parent component
      onEndCall();
    } catch (error) {
      console.error("Error ending call:", error);
      Alert.alert("Error", "Failed to end call");
    }
  };

  const handleMuteToggle = async () => {
    try {
      const newMutedState = !isMuted;
      await TwilioVoiceService.setMuted(newMutedState);
      setIsMuted(newMutedState);
      console.log("🔇 Mute toggled:", newMutedState);
    } catch (error) {
      console.error("Error toggling mute:", error);
      Alert.alert("Error", "Failed to toggle mute");
    }
  };

  const handleSpeakerToggle = () => {
    setIsSpeaker(!isSpeaker);
    // Speaker mode is handled by native audio routing
    console.log("🔊 Speaker toggled:", !isSpeaker);
  };

  const handleHoldToggle = async () => {
    try {
      const newHoldState = !isOnHold;
      await TwilioVoiceService.setOnHold(newHoldState);
      setIsOnHold(newHoldState);
      console.log("⏸️ Hold toggled:", newHoldState);
    } catch (error) {
      console.error("Error toggling hold:", error);
      Alert.alert("Error", "Failed to toggle hold");
    }
  };

  const handleSendDigits = async (digits: string) => {
    try {
      await TwilioVoiceService.sendDigits(digits);
      console.log("🔢 Sent digits:", digits);
    } catch (error) {
      console.error("Error sending digits:", error);
      Alert.alert("Error", "Failed to send digits");
    }
  };

  return (
    <View style={[styles.screenContainer, styles.darkBg]}>
      {/* Background Gradient Simulation */}
      <View style={[StyleSheet.absoluteFill, styles.gradientBg]} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.activeCallContent}>
          <View style={styles.activeHeader}>
            <View style={styles.mediumAvatar}>
              <User size={40} color="#D1D5DB" />
            </View>
            <Text style={styles.activeName}>
              {contactName || contactNumber}
            </Text>
            <Text style={styles.activeStatus}>
              {callStatus === "dialing"
                ? direction === "incoming"
                  ? "Ringing..."
                  : "Calling..."
                : callStatus === "connected"
                ? formatTime(duration)
                : "Ending..."}
            </Text>
            {callSid && (
              <Text
                style={[styles.activeStatus, { fontSize: 10, marginTop: 4 }]}
              >
                Call SID: {callSid.substring(0, 15)}...
              </Text>
            )}
          </View>

          <View
            style={[
              styles.controlsGrid,
              callStatus === "dialing" && styles.disabledControls,
            ]}
          >
            <ButtonCircle
              icon={MicOff}
              label="Mute"
              onClick={handleMuteToggle}
              active={isMuted}
            />
            <ButtonCircle
              icon={Grid3x3}
              label="Keypad"
              onClick={() => setIsKeypadOpen(!isKeypadOpen)}
              active={isKeypadOpen}
            />
            <ButtonCircle
              icon={Volume2}
              label="Speaker"
              onClick={handleSpeakerToggle}
              active={isSpeaker}
            />
            <ButtonCircle icon={PhoneIncoming} label="Add Call" />
            <ButtonCircle icon={Video} label="FaceTime" />
            <ButtonCircle icon={User} label="Contacts" />
          </View>

          <View style={styles.endCallContainer}>
            <TouchableOpacity
              onPress={handleEndCall}
              style={[styles.largeCircleButton, { backgroundColor: "#EF4444" }]}
            >
              <PhoneOff size={36} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default ActiveCallScreen;
