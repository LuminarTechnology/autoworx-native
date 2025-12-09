/**
 * Push Notification Service
 * Handles push notifications for incoming calls when app is in background/closed
 */

import { Platform } from "react-native";
import { isNativeModuleAvailable } from "@/src/utils/native-check";

// Lazy load native modules to prevent crashes in Expo Go
let notifee: any = null;
let messaging: any = null;
let VoipPushNotification: any = null;
let AndroidImportance: any = null;
let EventType: any = null;
let CallManagerService: any = null;

// Try to load native modules
if (isNativeModuleAvailable("notifee")) {
  const notifeeModule = require("@notifee/react-native");
  notifee = notifeeModule.default;
  AndroidImportance = notifeeModule.AndroidImportance;
  EventType = notifeeModule.EventType;
}

if (isNativeModuleAvailable("firebase")) {
  messaging = require("@react-native-firebase/messaging").default;
}

if (isNativeModuleAvailable("voip") && Platform.OS === "ios") {
  VoipPushNotification = require("react-native-voip-push-notification").default;
}

if (isNativeModuleAvailable("callkeep")) {
  CallManagerService = require("./call-manager.service").default;
}

export interface IncomingCallData {
  callUUID: string;
  callSid: string;
  callerNumber: string;
  callerName: string;
  twilioNumber: string;
}

class PushNotificationService {
  private initialized = false;

  /**
   * Initialize push notification service
   */
  async initialize() {
    if (this.initialized) return;

    // Check if native modules are available
    if (!notifee || !messaging) {
      console.warn("⚠️ Push notification native modules not available. Running in demo mode.");
      this.initialized = true;
      return;
    }

    await this.requestPermissions();

    if (Platform.OS === "ios" && VoipPushNotification) {
      this.setupVoipPush();
    }

    this.setupFirebaseMessaging();
    this.setupNotifee();

    this.initialized = true;
    console.log("✅ Push notification service initialized");
  }

  /**
   * Request notification permissions
   */
  async requestPermissions() {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log("✅ Notification permissions granted:", authStatus);
      } else {
        console.warn("⚠️ Notification permissions denied");
      }

      return enabled;
    } catch (error) {
      console.error("❌ Error requesting permissions:", error);
      return false;
    }
  }

  /**
   * Get FCM token
   */
  async getFCMToken(): Promise<string | null> {
    if (!messaging) {
      console.warn("⚠️ Firebase messaging not available");
      return null;
    }

    try {
      const token = await messaging().getToken();
      console.log("📱 FCM Token:", token);
      return token;
    } catch (error) {
      console.error("❌ Error getting FCM token:", error);
      return null;
    }
  }

  /**
   * Setup VoIP Push Notifications (iOS only)
   */
  private setupVoipPush() {
    // Register for VoIP notifications
    VoipPushNotification.registerVoipToken();

    // VoIP token received
    VoipPushNotification.addEventListener("register", (token: string) => {
      console.log("📱 VoIP Token:", token);
      // Send this token to your server
      this.sendVoipTokenToServer(token);
    });

    // Incoming VoIP notification
    VoipPushNotification.addEventListener(
      "notification",
      (notification: any) => {
        console.log("📲 VoIP notification received:", notification);
        this.handleIncomingVoipCall(notification);
      }
    );

    // VoIP call answered
    VoipPushNotification.addEventListener(
      "didLoadWithEvents",
      (events: any) => {
        console.log("📱 VoIP loaded with events:", events);
      }
    );

    console.log("✅ VoIP Push setup complete");
  }

  /**
   * Setup Firebase Cloud Messaging
   */
  private setupFirebaseMessaging() {
    // Handle background messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log("📲 Background message received:", remoteMessage);
      await this.handleBackgroundNotification(remoteMessage);
    });

    // Handle foreground messages
    messaging().onMessage(async (remoteMessage) => {
      console.log("📲 Foreground message received:", remoteMessage);
      await this.handleForegroundNotification(remoteMessage);
    });

    // Handle notification opened app
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("📲 Notification opened app:", remoteMessage);
      this.handleNotificationOpened(remoteMessage);
    });

    // Check if app was opened by notification
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log("📲 App opened by notification:", remoteMessage);
          this.handleNotificationOpened(remoteMessage);
        }
      });

    console.log("✅ Firebase messaging setup complete");
  }

  /**
   * Setup Notifee for advanced notifications
   */
  private setupNotifee() {
    // Handle notification actions
    notifee.onBackgroundEvent(async ({ type, detail }) => {
      console.log("📲 Notifee background event:", type, detail);

      if (type === EventType.PRESS) {
        // User pressed the notification
        const callData = detail.notification?.data as IncomingCallData;
        if (callData) {
          // Handle call answer from notification
          this.handleCallAnswerFromNotification(callData);
        }
      }
    });

    notifee.onForegroundEvent(({ type, detail }) => {
      console.log("📲 Notifee foreground event:", type, detail);

      if (type === EventType.PRESS) {
        const callData = detail.notification?.data as IncomingCallData;
        if (callData) {
          this.handleCallAnswerFromNotification(callData);
        }
      }
    });

    console.log("✅ Notifee setup complete");
  }

  /**
   * Handle incoming VoIP call (iOS)
   */
  private async handleIncomingVoipCall(notification: any) {
    const { callUUID, callerNumber, callerName, callSid, twilioNumber } =
      notification;

    console.log("📞 Processing incoming VoIP call:", {
      callUUID,
      callerNumber,
      callerName,
    });

    // Display call using CallKeep
    await CallManagerService.displayIncomingCall(
      callUUID,
      callerName || callerNumber,
      callerNumber,
      twilioNumber,
      callSid
    );
  }

  /**
   * Handle background notification
   */
  private async handleBackgroundNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) {
    const data = remoteMessage.data as any;

    if (data?.type === "incoming_call") {
      console.log("📞 Incoming call in background:", data);

      // For Android, display call notification
      if (Platform.OS === "android") {
        await this.displayCallNotification(data);

        // Also use CallKeep to show native call UI
        await CallManagerService.displayIncomingCall(
          data.callUUID,
          data.callerName || data.callerNumber,
          data.callerNumber,
          data.twilioNumber,
          data.callSid
        );
      }
    }
  }

  /**
   * Handle foreground notification
   */
  private async handleForegroundNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) {
    const data = remoteMessage.data as any;

    if (data?.type === "incoming_call") {
      console.log("📞 Incoming call in foreground:", data);

      // Display call notification
      await this.displayCallNotification(data);

      // Display using CallKeep
      await CallManagerService.displayIncomingCall(
        data.callUUID,
        data.callerName || data.callerNumber,
        data.callerNumber,
        data.twilioNumber,
        data.callSid
      );
    }
  }

  /**
   * Handle notification opened
   */
  private handleNotificationOpened(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) {
    const data = remoteMessage.data as any;

    if (data?.type === "incoming_call") {
      console.log("📞 Opening call from notification:", data);
      // Navigate to active call screen or handle call
    }
  }

  /**
   * Display call notification using Notifee
   */
  private async displayCallNotification(data: IncomingCallData) {
    try {
      // Create channel for call notifications (Android)
      const channelId = await notifee.createChannel({
        id: "call",
        name: "Call Notifications",
        importance: AndroidImportance.HIGH,
        sound: "default",
      });

      // Display notification
      await notifee.displayNotification({
        title: "Incoming Call",
        body: `${data.callerName || data.callerNumber} is calling...`,
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: "default",
          },
          fullScreenAction: {
            id: "default",
          },
          category: "call",
          actions: [
            {
              title: "Answer",
              pressAction: {
                id: "answer",
              },
            },
            {
              title: "Decline",
              pressAction: {
                id: "decline",
              },
            },
          ],
        },
        ios: {
          categoryId: "call",
          sound: "default",
        },
        data: data as any,
      });

      console.log("✅ Call notification displayed");
    } catch (error) {
      console.error("❌ Error displaying call notification:", error);
    }
  }

  /**
   * Handle call answer from notification
   */
  private handleCallAnswerFromNotification(callData: IncomingCallData) {
    console.log("📞 Answering call from notification:", callData);
    // Emit event or navigate to call screen
    CallManagerService.emit("answerCall", callData.callUUID);
  }

  /**
   * Send VoIP token to server
   */
  private async sendVoipTokenToServer(token: string) {
    try {
      // Send token to your backend
      console.log("📤 Sending VoIP token to server:", token);
      // await fetch('https://autoworx.tech/api/voip-token', {
      //   method: 'POST',
      //   body: JSON.stringify({ token }),
      // });
    } catch (error) {
      console.error("❌ Error sending VoIP token:", error);
    }
  }

  /**
   * Send FCM token to server
   */
  async sendFCMTokenToServer(userId: string) {
    try {
      const token = await this.getFCMToken();
      if (!token) return;

      console.log("📤 Sending FCM token to server for user:", userId);
      // await fetch('https://autoworx.tech/api/fcm-token', {
      //   method: 'POST',
      //   body: JSON.stringify({ userId, token }),
      // });
    } catch (error) {
      console.error("❌ Error sending FCM token:", error);
    }
  }

  /**
   * Simulate incoming call (for testing)
   */
  async simulateIncomingCall(callerNumber: string, callerName: string) {
    if (!notifee) {
      console.warn("⚠️ Notifee not available - cannot simulate incoming call");
      return;
    }

    const callUUID = `${Date.now()}`;
    const callData: IncomingCallData = {
      callUUID,
      callSid: `CA${Date.now()}`,
      callerNumber,
      callerName,
      twilioNumber: "+1234567890",
    };

    if (Platform.OS === "ios" && VoipPushNotification) {
      this.handleIncomingVoipCall(callData);
    } else {
      await this.displayCallNotification(callData);
      if (CallManagerService) {
        await CallManagerService.displayIncomingCall(
          callUUID,
          callerName || callerNumber,
          callerNumber,
          callData.twilioNumber,
          callData.callSid
        );
      }
    }
  }
}

export default new PushNotificationService();
