/**
 * Call Manager Service
 * Manages call states and interactions with native call UI
 */

import EventEmitter from "eventemitter3";
import { Platform } from "react-native";
import { isNativeModuleAvailable } from "@/src/utils/native-check";

// Lazy load CallKeep to prevent crashes in Expo Go
let RNCallKeep: any = null;

if (isNativeModuleAvailable("callkeep")) {
  RNCallKeep = require("react-native-callkeep").default;
}

export interface CallDetails {
  callUUID: string;
  callSid?: string;
  handle: string; // Phone number or caller name
  fromNumber: string;
  toNumber: string;
  direction: "incoming" | "outgoing";
  isVideo: boolean;
}

class CallManagerService extends EventEmitter {
  private activeCalls: Map<string, CallDetails> = new Map();
  private initialized = false;

  /**
   * Check if CallKeep is available
   */
  private isAvailable(): boolean {
    return RNCallKeep !== null;
  }

  /**
   * Initialize CallKeep
   */
  async initialize() {
    if (this.initialized) return;

    // Check if CallKeep is available
    if (!this.isAvailable()) {
      console.warn("⚠️ CallKeep not available. Running in demo mode.");
      this.initialized = true;
      return;
    }

    const options = {
      ios: {
        appName: "AutoWorx",
        supportsVideo: false,
        maximumCallGroups: "1",
        maximumCallsPerCallGroup: "1",
      },
      android: {
        alertTitle: "Permissions required",
        alertDescription:
          "This application needs to access your phone accounts",
        cancelButton: "Cancel",
        okButton: "OK",
        imageName: "phone_account_icon",
        additionalPermissions: [],
        selfManaged: true,
      },
    };

    try {
      await RNCallKeep.setup(options);
      this.setupEventListeners();
      this.initialized = true;
      console.log("✅ CallKeep initialized successfully");
    } catch (error) {
      console.error("❌ CallKeep initialization failed:", error);
    }
  }

  /**
   * Setup CallKeep event listeners
   */
  private setupEventListeners() {
    // Answer call
    RNCallKeep.addEventListener("answerCall", ({ callUUID }) => {
      console.log("📞 Answer call:", callUUID);
      this.emit("answerCall", callUUID);
    });

    // End call
    RNCallKeep.addEventListener("endCall", ({ callUUID }) => {
      console.log("📴 End call:", callUUID);
      this.emit("endCall", callUUID);
      this.removeCall(callUUID);
    });

    // Call connected
    RNCallKeep.addEventListener(
      "didPerformSetMutedCallAction",
      ({ muted, callUUID }) => {
        console.log("🔇 Call muted:", muted, callUUID);
        this.emit("muteCall", { callUUID, muted });
      }
    );

    // Did receive start call action
    RNCallKeep.addEventListener(
      "didReceiveStartCallAction",
      ({ handle, callUUID }) => {
        console.log("📤 Start outgoing call:", handle, callUUID);
        this.emit("startOutgoingCall", { handle, callUUID });
      }
    );

    // Did display incoming call
    RNCallKeep.addEventListener(
      "didDisplayIncomingCall",
      ({ callUUID, handle, fromPushKit }) => {
        console.log(
          "📲 Displayed incoming call:",
          callUUID,
          handle,
          fromPushKit
        );
      }
    );

    // Did activate audio session
    RNCallKeep.addEventListener("didActivateAudioSession", () => {
      console.log("🔊 Audio session activated");
      this.emit("audioSessionActivated");
    });
  }

  /**
   * Display incoming call
   */
  async displayIncomingCall(
    callUUID: string,
    handle: string,
    fromNumber: string,
    toNumber: string,
    callSid?: string
  ) {
    const callDetails: CallDetails = {
      callUUID,
      callSid,
      handle,
      fromNumber,
      toNumber,
      direction: "incoming",
      isVideo: false,
    };

    this.activeCalls.set(callUUID, callDetails);

    if (!this.isAvailable()) {
      console.warn("⚠️ CallKeep not available - call display skipped");
      return;
    }

    try {
      await RNCallKeep.displayIncomingCall(
        callUUID,
        handle,
        handle,
        "number",
        false // hasVideo
      );
      console.log("✅ Incoming call displayed:", callUUID, handle);
    } catch (error) {
      console.error("❌ Error displaying incoming call:", error);
    }
  }

  /**
   * Start outgoing call
   */
  async startOutgoingCall(
    callUUID: string,
    handle: string,
    fromNumber: string,
    toNumber: string
  ) {
    const callDetails: CallDetails = {
      callUUID,
      handle,
      fromNumber,
      toNumber,
      direction: "outgoing",
      isVideo: false,
    };

    this.activeCalls.set(callUUID, callDetails);

    if (!this.isAvailable()) {
      console.warn("⚠️ CallKeep not available - outgoing call UI skipped");
      return;
    }

    try {
      await RNCallKeep.startCall(callUUID, handle, handle);
      console.log("✅ Outgoing call started:", callUUID, handle);
    } catch (error) {
      console.error("❌ Error starting outgoing call:", error);
    }
  }

  /**
   * End call
   */
  async endCall(callUUID: string) {
    if (!this.isAvailable()) {
      this.removeCall(callUUID);
      console.warn("⚠️ CallKeep not available - end call skipped");
      return;
    }

    try {
      await RNCallKeep.endCall(callUUID);
      this.removeCall(callUUID);
      console.log("✅ Call ended:", callUUID);
    } catch (error) {
      console.error("❌ Error ending call:", error);
    }
  }

  /**
   * Report call connected
   */
  async reportCallConnected(callUUID: string) {
    if (!this.isAvailable()) {
      console.warn("⚠️ CallKeep not available - report connected skipped");
      return;
    }

    try {
      await RNCallKeep.setCurrentCallActive(callUUID);
      console.log("✅ Call connected:", callUUID);
    } catch (error) {
      console.error("❌ Error reporting call connected:", error);
    }
  }

  /**
   * Report call ended
   */
  async reportCallEnded(callUUID: string, reason: number = 1) {
    if (!this.isAvailable()) {
      this.removeCall(callUUID);
      console.warn("⚠️ CallKeep not available - report ended skipped");
      return;
    }

    try {
      // Reason codes: 1 = failed, 2 = remote ended, 3 = unanswered, 6 = answered elsewhere
      await RNCallKeep.reportEndCallWithUUID(callUUID, reason);
      this.removeCall(callUUID);
      console.log("✅ Call ended reported:", callUUID, reason);
    } catch (error) {
      console.error("❌ Error reporting call ended:", error);
    }
  }

  /**
   * Check if has phone account (Android)
   */
  async checkPhoneAccountEnabled() {
    if (Platform.OS === "android") {
      return await RNCallKeep.checkPhoneAccountEnabled();
    }
    return true;
  }

  /**
   * Request permissions
   */
  async requestPermissions() {
    if (!this.isAvailable()) {
      console.warn("⚠️ CallKeep not available - permissions skipped");
      return true;
    }

    try {
      if (Platform.OS === "android") {
        const granted = await RNCallKeep.checkPhoneAccountEnabled();
        if (!granted) {
          await RNCallKeep.setAvailable(true);
        }
      }
      return true;
    } catch (error) {
      console.error("❌ Error requesting permissions:", error);
      return false;
    }
  }

  /**
   * Get call details
   */
  getCall(callUUID: string): CallDetails | undefined {
    return this.activeCalls.get(callUUID);
  }

  /**
   * Get all active calls
   */
  getActiveCalls(): CallDetails[] {
    return Array.from(this.activeCalls.values());
  }

  /**
   * Remove call from tracking
   */
  private removeCall(callUUID: string) {
    this.activeCalls.delete(callUUID);
  }

  /**
   * Clear all calls
   */
  clearAllCalls() {
    this.activeCalls.clear();
  }
}

export default new CallManagerService();
