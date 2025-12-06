import ButtonCircle from "@/src/components/communication/ButtonCircle";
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
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ActiveCallScreenProps = {
  contactName?: string;
  contactNumber: string;
  status: "dialing" | "connected" | "ending";
  onEndCall: () => void;
};

const ActiveCallScreen = ({
  contactName,
  contactNumber,
  status,
  onEndCall,
}: ActiveCallScreenProps) => {
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isKeypadOpen, setIsKeypadOpen] = useState(false);

  useEffect(() => {
    let timer: number;
    if (status === "connected") {
      timer = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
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
              {status === "dialing"
                ? "Calling..."
                : status === "connected"
                ? formatTime(duration)
                : "Ending..."}
            </Text>
          </View>

          <View
            style={[
              styles.controlsGrid,
              status === "dialing" && styles.disabledControls,
            ]}
          >
            <ButtonCircle
              icon={MicOff}
              label="Mute"
              onClick={() => setIsMuted(!isMuted)}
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
              onClick={() => setIsSpeaker(!isSpeaker)}
              active={isSpeaker}
            />
            <ButtonCircle icon={PhoneIncoming} label="Add Call" />
            <ButtonCircle icon={Video} label="FaceTime" />
            <ButtonCircle icon={User} label="Contacts" />
          </View>

          <View style={styles.endCallContainer}>
            <TouchableOpacity
              onPress={onEndCall}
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
