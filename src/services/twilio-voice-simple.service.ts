/**
 * Twilio Voice Service - Simple Implementation
 * Based on: https://www.twilio.com/docs/voice/sdks/react-native
 */

import { isNativeModuleAvailable } from "@/src/utils/native-check";

// Lazy load Twilio SDK
let Voice: any = null;

if (isNativeModuleAvailable("twilio")) {
  const twilioSdk = require("@twilio/voice-react-native-sdk");
  Voice = twilioSdk.Voice;
}

class TwilioVoiceSimple {
  private voice: any = null;
  private activeCall: any = null;
  private callInvite: any = null;

  constructor() {
    if (Voice) {
      this.voice = new Voice();
      this.setupListeners();
    } else {
      console.warn("⚠️ Twilio Voice SDK not available (Expo Go mode)");
    }
  }

  /**
   * Check if SDK is available
   */
  isAvailable(): boolean {
    return !!this.voice;
  }

  /**
   * Register for incoming calls with access token from your backend
   */
  async register(accessToken: string) {
    if (!this.voice) {
      throw new Error(
        "Twilio Voice SDK not available. Need development build: npx expo prebuild && npx expo run:android"
      );
    }

    try {
      await this.voice.register(accessToken);
      console.log("✅ Registered for incoming calls");
    } catch (error) {
      console.error("❌ Register failed:", error);
      throw error;
    }
  }

  /**
   * Unregister from receiving calls
   */
  async unregister() {
    if (!this.voice) return;

    try {
      await this.voice.unregister();
      console.log("✅ Unregistered");
    } catch (error) {
      console.error("❌ Unregister failed:", error);
    }
  }

  /**
   * Make an outgoing call
   */
  async connect(accessToken: string, params: { To: string; From?: string }) {
    if (!this.voice) {
      throw new Error(
        "Twilio Voice SDK not available. Need development build: npx expo prebuild && npx expo run:android"
      );
    }

    try {
      const call = await this.voice.connect(accessToken, params);
      this.activeCall = call;
      console.log("✅ Outgoing call initiated");
      return call;
    } catch (error) {
      console.error("❌ Connect failed:", error);
      throw error;
    }
  }

  /**
   * Accept incoming call
   */
  acceptCall() {
    if (!this.voice) {
      throw new Error(
        "Twilio Voice SDK not available. Need development build."
      );
    }

    if (!this.callInvite) {
      console.warn("⚠️ No incoming call to accept");
      return;
    }

    try {
      this.callInvite.accept();
      console.log("✅ Call accepted");
    } catch (error) {
      console.error("❌ Accept failed:", error);
    }
  }

  /**
   * Reject incoming call
   */
  rejectCall() {
    if (!this.callInvite) {
      console.warn("⚠️ No incoming call to reject");
      return;
    }

    try {
      this.callInvite.reject();
      console.log("✅ Call rejected");
      this.callInvite = null;
    } catch (error) {
      console.error("❌ Reject failed:", error);
    }
  }

  /**
   * Disconnect active call
   */
  disconnect() {
    if (!this.activeCall) {
      console.warn("⚠️ No active call to disconnect");
      return;
    }

    try {
      this.activeCall.disconnect();
      console.log("✅ Call disconnected");
    } catch (error) {
      console.error("❌ Disconnect failed:", error);
    }
  }

  /**
   * Mute/unmute call
   */
  setMuted(muted: boolean) {
    if (!this.activeCall) {
      console.warn("⚠️ No active call");
      return;
    }

    try {
      this.activeCall.mute(muted);
      console.log(`🔇 Mute: ${muted}`);
    } catch (error) {
      console.error("❌ Mute failed:", error);
    }
  }

  /**
   * Hold/unhold call
   */
  setOnHold(hold: boolean) {
    if (!this.activeCall) {
      console.warn("⚠️ No active call");
      return;
    }

    try {
      this.activeCall.hold(hold);
      console.log(`⏸️ Hold: ${hold}`);
    } catch (error) {
      console.error("❌ Hold failed:", error);
    }
  }

  /**
   * Send DTMF digits
   */
  sendDigits(digits: string) {
    if (!this.activeCall) {
      console.warn("⚠️ No active call");
      return;
    }

    try {
      this.activeCall.sendDigits(digits);
      console.log(`🔢 Sent digits: ${digits}`);
    } catch (error) {
      console.error("❌ Send digits failed:", error);
    }
  }

  /**
   * Get active call info
   */
  getCallInfo() {
    if (!this.activeCall) return null;

    try {
      return {
        sid: this.activeCall.getSid(),
        from: this.activeCall.getFrom(),
        to: this.activeCall.getTo(),
        isMuted: this.activeCall.isMuted(),
        isOnHold: this.activeCall.isOnHold(),
      };
    } catch (error) {
      console.error("❌ Get call info failed:", error);
      return null;
    }
  }

  /**
   * Setup event listeners
   */
  private setupListeners() {
    if (!this.voice) return;

    // Incoming call
    this.voice.on("callInvite", (callInvite: any) => {
      console.log("📞 Incoming call from:", callInvite.getFrom());
      this.callInvite = callInvite;

      // You can now call acceptCall() or rejectCall()
    });

    // Call connected
    this.voice.on("callConnected", (call: any) => {
      console.log("✅ Call connected");
      this.activeCall = call;
    });

    // Call disconnected
    this.voice.on("callDisconnected", (call: any, error: any) => {
      console.log("📴 Call disconnected");
      if (error) {
        console.error("Disconnect error:", error);
      }
      this.activeCall = null;
    });

    // Call ringing
    this.voice.on("callRinging", (call: any) => {
      console.log("📞 Call ringing");
    });

    // Errors
    this.voice.on("error", (error: any) => {
      console.error("❌ Voice SDK error:", error);
    });
  }
}

// Export singleton instance
export default new TwilioVoiceSimple();
