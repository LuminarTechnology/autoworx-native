/**
 * Twilio Voice Service - Simplified
 * Following: https://www.twilio.com/docs/voice/sdks/react-native
 */

import { isNativeModuleAvailable } from "@/src/utils/native-check";

// Lazy load Twilio SDK to prevent crashes in Expo Go
let Voice: any = null;

if (isNativeModuleAvailable("twilio")) {
  const twilioSdk = require("@twilio/voice-react-native-sdk");
  Voice = twilioSdk.Voice;
}

export interface TwilioCallInfo {
  callSid?: string;
  from?: string;
  to?: string;
  state:
    | "connecting"
    | "ringing"
    | "connected"
    | "reconnecting"
    | "disconnected";
  isMuted: boolean;
  isOnHold: boolean;
  direction: "incoming" | "outgoing";
}

class TwilioVoiceService extends EventEmitter {
  private voice: any = null;
  private activeCall: any = null;
  private accessToken: string | null = null;
  private initialized = false;

  constructor() {
    super();
    if (Voice) {
      this.voice = new Voice();
    }
  }

  /**
   * Initialize the Twilio Voice SDK
   */
  async initialize(identity: string) {
    if (this.initialized) return;

    // Check if Twilio SDK is available
    if (!Voice || !this.voice) {
      console.warn("⚠️ Twilio Voice SDK not available. Running in demo mode.");
      this.initialized = true;
      return;
    }

    try {
      console.log("🎤 Initializing Twilio Voice SDK for:", identity);

      // Get access token from backend
      const tokenData = await TwilioApiService.getAccessToken(identity);
      this.accessToken = tokenData.token;

      // Register the device with Twilio
      await this.voice.register(this.accessToken);

      // Setup event listeners
      this.setupEventListeners();

      this.initialized = true;
      console.log("✅ Twilio Voice SDK initialized successfully");
    } catch (error) {
      console.error("❌ Failed to initialize Twilio Voice SDK:", error);
      throw error;
    }
  }

  /**
   * Setup Twilio Voice SDK event listeners
   */
  private setupEventListeners() {
    // Call invite received (incoming call)
    this.voice.on(Voice.Event.CallInvite, (callInvite) => {
      console.log("📞 Incoming call invite:", callInvite.getCallSid());
      this.emit("callInvite", {
        callSid: callInvite.getCallSid(),
        from: callInvite.getFrom(),
        to: callInvite.getTo(),
        customParameters: callInvite.getCustomParameters(),
      });

      // Auto-accept or show UI to accept
      // callInvite.accept(); // Uncomment to auto-accept
    });

    // Call invite cancelled
    this.voice.on(
      Voice.Event.CancelledCallInvite,
      (cancelledCallInvite, error) => {
        console.log(
          "📴 Call invite cancelled:",
          cancelledCallInvite.getCallSid()
        );
        this.emit("callInviteCancelled", {
          callSid: cancelledCallInvite.getCallSid(),
          error,
        });
      }
    );

    // Registration successful
    this.voice.on(Voice.Event.Registered, () => {
      console.log("✅ Twilio Voice registered");
      this.emit("registered");
    });

    // Registration failed
    this.voice.on(Voice.Event.RegistrationFailed, (error) => {
      console.error("❌ Twilio Voice registration failed:", error);
      this.emit("registrationFailed", error);
    });

    // Unregistered
    this.voice.on(Voice.Event.Unregistered, () => {
      console.log("📴 Twilio Voice unregistered");
      this.emit("unregistered");
    });

    // Error occurred
    this.voice.on(Voice.Event.Error, (error) => {
      console.error("❌ Twilio Voice error:", error);
      this.emit("error", error);
    });
  }

  /**
   * Setup call event listeners
   */
  private setupCallListeners(call: Call) {
    // Call connected
    call.on(Call.Event.Connected, () => {
      console.log("✅ Call connected:", call.getSid());
      this.emit("callConnected", this.getCallInfo(call));
    });

    // Call connecting (outgoing)
    call.on(Call.Event.Connecting, () => {
      console.log("📞 Call connecting:", call.getSid());
      this.emit("callConnecting", this.getCallInfo(call));
    });

    // Call ringing (outgoing)
    call.on(Call.Event.Ringing, () => {
      console.log("📞 Call ringing:", call.getSid());
      this.emit("callRinging", this.getCallInfo(call));
    });

    // Call reconnecting
    call.on(Call.Event.Reconnecting, (error) => {
      console.log("🔄 Call reconnecting:", call.getSid(), error);
      this.emit("callReconnecting", this.getCallInfo(call));
    });

    // Call reconnected
    call.on(Call.Event.Reconnected, () => {
      console.log("✅ Call reconnected:", call.getSid());
      this.emit("callReconnected", this.getCallInfo(call));
    });

    // Call disconnected
    call.on(Call.Event.Disconnected, (error) => {
      console.log("📴 Call disconnected:", call.getSid(), error);
      this.emit("callDisconnected", this.getCallInfo(call));
      this.activeCall = null;
    });

    // Call quality warning changed
    call.on(
      Call.Event.QualityWarningsChanged,
      (currentWarnings, previousWarnings) => {
        console.log("⚠️ Call quality warnings:", currentWarnings);
        this.emit("qualityWarningsChanged", {
          currentWarnings,
          previousWarnings,
        });
      }
    );
  }

  /**
   * Make an outgoing call
   */
  async makeCall(to: string, params?: Record<string, string>) {
    try {
      if (!this.initialized) {
        throw new Error("Twilio Voice SDK not initialized");
      }

      console.log("📤 Making outgoing call to:", to);

      // Connect the call
      const call = await this.voice.connect(this.accessToken!, {
        params: {
          To: to,
          ...params,
        },
      });

      this.activeCall = call;
      this.setupCallListeners(call);

      console.log("✅ Outgoing call initiated:", call.getSid());
      return call;
    } catch (error) {
      console.error("❌ Failed to make call:", error);
      throw error;
    }
  }

  /**
   * Accept an incoming call
   */
  async acceptCall(callInvite: any) {
    try {
      console.log("✅ Accepting call:", callInvite.getCallSid());

      const call = await callInvite.accept();
      this.activeCall = call;
      this.setupCallListeners(call);

      return call;
    } catch (error) {
      console.error("❌ Failed to accept call:", error);
      throw error;
    }
  }

  /**
   * Reject an incoming call
   */
  async rejectCall(callInvite: any) {
    try {
      console.log("❌ Rejecting call:", callInvite.getCallSid());
      await callInvite.reject();
    } catch (error) {
      console.error("❌ Failed to reject call:", error);
      throw error;
    }
  }

  /**
   * Disconnect the active call
   */
  async disconnectCall() {
    try {
      if (!this.activeCall) {
        console.warn("⚠️ No active call to disconnect");
        return;
      }

      console.log("📴 Disconnecting call:", this.activeCall.getSid());
      await this.activeCall.disconnect();
      this.activeCall = null;
    } catch (error) {
      console.error("❌ Failed to disconnect call:", error);
      throw error;
    }
  }

  /**
   * Mute/unmute the call
   */
  async setMuted(muted: boolean) {
    try {
      if (!this.activeCall) {
        throw new Error("No active call");
      }

      await this.activeCall.mute(muted);
      console.log(muted ? "🔇 Call muted" : "🔊 Call unmuted");
      this.emit("muteChanged", muted);
    } catch (error) {
      console.error("❌ Failed to mute/unmute call:", error);
      throw error;
    }
  }

  /**
   * Hold/unhold the call
   */
  async setOnHold(onHold: boolean) {
    try {
      if (!this.activeCall) {
        throw new Error("No active call");
      }

      await this.activeCall.hold(onHold);
      console.log(onHold ? "⏸️ Call on hold" : "▶️ Call resumed");
      this.emit("holdChanged", onHold);
    } catch (error) {
      console.error("❌ Failed to hold/unhold call:", error);
      throw error;
    }
  }

  /**
   * Send DTMF digits (keypad)
   */
  async sendDigits(digits: string) {
    try {
      if (!this.activeCall) {
        throw new Error("No active call");
      }

      await this.activeCall.sendDigits(digits);
      console.log("🔢 Sent digits:", digits);
      this.emit("digitsSent", digits);
    } catch (error) {
      console.error("❌ Failed to send digits:", error);
      throw error;
    }
  }

  /**
   * Get current call information
   */
  getCallInfo(call?: Call): TwilioCallInfo | null {
    const targetCall = call || this.activeCall;
    if (!targetCall) return null;

    return {
      callSid: targetCall.getSid(),
      from: targetCall.getFrom(),
      to: targetCall.getTo(),
      state: targetCall.getState() as any,
      isMuted: targetCall.isMuted(),
      isOnHold: targetCall.isOnHold(),
      direction: targetCall.getInitialConnectedTimestamp()
        ? "incoming"
        : "outgoing",
    };
  }

  /**
   * Get active call
   */
  getActiveCall(): Call | null {
    return this.activeCall;
  }

  /**
   * Check if there's an active call
   */
  hasActiveCall(): boolean {
    return this.activeCall !== null;
  }

  /**
   * Get call metrics
   */
  getCallMetrics() {
    if (!this.activeCall) return null;
    return this.activeCall.getStats();
  }

  /**
   * Unregister from Twilio Voice
   */
  async unregister() {
    try {
      if (this.activeCall) {
        await this.disconnectCall();
      }

      await this.voice.unregister();
      this.initialized = false;
      console.log("✅ Twilio Voice unregistered");
    } catch (error) {
      console.error("❌ Failed to unregister:", error);
      throw error;
    }
  }

  /**
   * Get audio devices (iOS)
   */
  async getAudioDevices() {
    if (Platform.OS !== "ios") return [];
    try {
      return await this.voice.getAudioDevices();
    } catch (error) {
      console.error("❌ Failed to get audio devices:", error);
      return [];
    }
  }

  /**
   * Get call quality (connection quality)
   */
  getCallQuality() {
    if (!this.activeCall) return null;

    try {
      const stats = this.activeCall.getStats();
      return {
        qualityWarnings: this.activeCall.getQualityWarnings(),
        stats,
      };
    } catch (error) {
      console.error("❌ Failed to get call quality:", error);
      return null;
    }
  }
}

export default new TwilioVoiceService();
