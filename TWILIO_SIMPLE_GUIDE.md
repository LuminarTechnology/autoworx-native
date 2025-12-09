# Twilio Voice React Native - Simple Setup

This is a **simplified implementation** following the official Twilio Voice React Native SDK documentation:
https://www.twilio.com/docs/voice/sdks/react-native

## 📱 Files

### Core Service

- **`src/services/twilio-voice-simple.service.ts`** - Simple wrapper around Twilio Voice SDK
  - `register(token)` - Register for incoming calls
  - `connect(token, params)` - Make outgoing call
  - `acceptCall()` - Accept incoming call
  - `rejectCall()` - Reject incoming call
  - `disconnect()` - Hang up active call
  - `setMuted(boolean)` - Mute/unmute
  - `setOnHold(boolean)` - Hold/unhold
  - `sendDigits(digits)` - Send DTMF

### Example Screen

- **`src/app/screens/communication/SimpleTwilioExample.tsx`** - Example UI showing usage

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install @twilio/voice-react-native-sdk
```

### 2. Build Native App (Required!)

Twilio Voice SDK needs native modules, so you **cannot use Expo Go**.

```bash
# Generate native code
npx expo prebuild

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

### 3. Backend Setup

Your backend needs to provide access tokens. Example endpoint:

**POST /api/twilio/token**

```json
{
  "identity": "user123"
}
```

Response:

```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

Generate token using Twilio Helper Library:

```javascript
const AccessToken = require("twilio").jwt.AccessToken;
const VoiceGrant = AccessToken.VoiceGrant;

const token = new AccessToken(twilioAccountSid, twilioApiKey, twilioApiSecret, {
  identity: "user123",
});

const grant = new VoiceGrant({
  outgoingApplicationSid: "APxxxxx", // Your TwiML App SID
  incomingAllow: true,
});

token.addGrant(grant);
return token.toJwt();
```

## 📖 Usage Example

```typescript
import TwilioVoice from "@/src/services/twilio-voice-simple.service";

// 1. Get access token from your backend
const response = await fetch("https://your-backend.com/api/twilio/token");
const { token } = await response.json();

// 2. Register for incoming calls
await TwilioVoice.register(token);

// 3. Make an outgoing call
await TwilioVoice.connect(token, {
  To: "+1234567890",
});

// 4. During call - mute
TwilioVoice.setMuted(true);

// 5. Hang up
TwilioVoice.disconnect();
```

## 🎯 Events

The service automatically handles these events:

- **`callInvite`** - Incoming call received
- **`callConnected`** - Call connected
- **`callDisconnected`** - Call ended
- **`callRinging`** - Outgoing call ringing
- **`error`** - SDK errors

Check console logs to see events in action.

## ⚠️ Important Notes

1. **Native Build Required** - This will NOT work in Expo Go
2. **Backend Required** - You need a backend to generate access tokens
3. **TwiML App** - Create a TwiML app in Twilio Console
4. **Permissions** - App needs microphone permissions

## 🔗 Official Resources

- [Twilio Voice React Native SDK Docs](https://www.twilio.com/docs/voice/sdks/react-native)
- [API Reference](https://github.com/twilio/twilio-voice-react-native/blob/latest/docs/api/voice-react-native-sdk.md)
- [Example App (GitHub)](https://github.com/twilio/twilio-voice-react-native-app)
- [Access Tokens Guide](https://www.twilio.com/docs/iam/access-tokens)

## 🧪 Testing

1. Open the app and navigate to the "Call" tab
2. Click "Get Token from Backend" (update URL to your backend)
3. Click "Register" to register for incoming calls
4. Enter a phone number and click "Call"
5. Use "Toggle Mute" to mute during call
6. Click "Hang Up" to end call

## 📝 Next Steps

- Update backend URL in `SimpleTwilioExample.tsx`
- Add proper error handling
- Implement CallKit for native call UI (optional)
- Add push notifications for incoming calls (optional)
