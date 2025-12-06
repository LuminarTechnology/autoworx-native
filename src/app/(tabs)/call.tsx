import React, { useState } from "react";
import { PermissionsAndroid, Platform, StatusBar, View } from "react-native";
import { styles } from "../../style/communication.style";
import ActiveCallScreen from "../screens/communication/ActiveCallScreen";
import DialerScreen from "../screens/communication/DialerScreen";
import IncomingCallScreen from "../screens/communication/IncomingCallScreen";

export default function CallApp() {
  const [screen, setScreen] = useState("dialer"); // dialer, incoming, outbound, active
  const [activeCallData, setActiveCallData] = useState<{
    name: string;
    number: string;
  } | null>(null);

  const requestMicrophonePermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: "Microphone Permission",
            message:
              "This app needs access to your microphone so you can talk during calls.",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log("Microphone permission granted");
          return true;
        } else {
          console.log("Microphone permission denied");
          return false;
        }
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    // On iOS, permissions are handled by the OS/Info.plist automatically on first use
    return true;
  };

  const startOutboundCall = async (number: string) => {
    // Check permission before starting call
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) return;

    setActiveCallData({ name: "Unknown", number: number });
    setScreen("outbound");

    // Simulate connection
    setTimeout(() => {
      setScreen(prev => (prev === "outbound" ? "active" : prev));
    }, 2500);
  };

  const startIncomingCall = () => {
    setActiveCallData({ name: "Alice Johnson", number: "+1 (555) 019-2834" });
    setScreen("incoming");
  };

  const acceptCall = async () => {
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) return;
    setScreen("active");
  };

  const endCall = () => {
    setScreen("dialer");
    setActiveCallData(null);
  };

  return (
    <>
      <StatusBar
        barStyle={screen === "dialer" ? "dark-content" : "light-content"}
      />
      <View style={styles.container}>
        {screen === "dialer" && (
          <DialerScreen
            onCall={startOutboundCall}
            onSimulateIncoming={startIncomingCall}
          />
        )}

        {screen === "incoming" && activeCallData && (
          <IncomingCallScreen
            callerName={activeCallData.name}
            callerNumber={activeCallData.number}
            onAnswer={acceptCall}
            onDecline={endCall}
          />
        )}

        {screen === "outbound" && activeCallData && (
          <ActiveCallScreen
            contactName={activeCallData.name}
            contactNumber={activeCallData.number}
            status="dialing"
            onEndCall={endCall}
          />
        )}

        {screen === "active" && activeCallData && (
          <ActiveCallScreen
            contactName={activeCallData.name}
            contactNumber={activeCallData.number}
            status="connected"
            onEndCall={endCall}
          />
        )}
      </View>
    </>
  );
}
