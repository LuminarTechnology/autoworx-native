import React, { useEffect, useRef } from "react";

import { styles } from "@/src/style/communication.style";
import { Phone, PhoneOff, User } from "lucide-react-native";
import {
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
};
const IncomingCallScreen = ({
  callerName,
  callerNumber,
  onAnswer,
  onDecline,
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
                    onPress={onDecline}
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
                    onPress={onAnswer}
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
