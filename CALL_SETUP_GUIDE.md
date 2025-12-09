# 📞 React Native Call Handling Setup Guide

## Overview

This project demonstrates **background call handling** in React Native using:

- **Firebase Cloud Messaging (FCM)** for Android push notifications
- **VoIP Push Notifications** for iOS background calls
- **React Native CallKeep** for native call UI
- **Twilio API integration** for actual voice calls

## ✅ What This Solves

**Problem**: Web/PWA cannot receive incoming calls when app is closed or in background.

**Solution**: React Native with push notifications can:

- ✅ Receive calls when app is **completely closed**
- ✅ Show native call UI (like regular phone calls)
- ✅ Wake up the device with ringing
- ✅ Handle calls from lock screen
- ✅ Integrate with system call history (iOS)

---

## 📁 Project Structure

```
src/
├── services/
│   ├── twilio-api.service.ts          # API integration with Twilio backend
│   ├── call-manager.service.ts        # Native call UI management
│   ├── push-notification.service.ts   # Push notification handling
│   └── app-init.service.ts            # App initialization
├── app/
│   ├── screens/communication/
│   │   ├── CallTestScreen.tsx         # 🧪 Test dashboard
│   │   ├── IncomingCallScreen.tsx     # Incoming call UI
│   │   ├── ActiveCallScreen.tsx       # Active call UI
│   │   └── DialerScreen.tsx           # Dialer UI
│   └── _layout.tsx                    # App initialization
```

---

## 🚀 Quick Start

### 1. Install Dependencies

Already installed:

```bash
npm install @react-native-firebase/app @react-native-firebase/messaging
npm install react-native-callkeep
npm install react-native-voip-push-notification
npm install @notifee/react-native
```

### 2. Run the App

```bash
# iOS
npm run ios

# Android
npm run android
```

### 3. Access Test Screen

1. Open the app
2. Navigate to **Call** tab
3. Click **🧪 Test Screen** button (top right)

---

## 🔧 Configuration Required

### Firebase Setup (Android & iOS)

1. **Create Firebase Project**

   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project or use existing

2. **Add Android App**

   - Package name: `com.yourcompany.autoworx`
   - Download `google-services.json`
   - Place in `android/app/`

3. **Add iOS App**

   - Bundle ID: `com.yourcompany.autoworx`
   - Download `GoogleService-Info.plist`
   - Add to Xcode project

4. **Update Android Configuration**

   `android/build.gradle`:

   ```gradle
   buildscript {
     dependencies {
       classpath 'com.google.gms:google-services:4.3.15'
     }
   }
   ```

   `android/app/build.gradle`:

   ```gradle
   apply plugin: 'com.google.gms.google-services'
   ```

5. **Update iOS Configuration**

   `ios/Podfile`:

   ```ruby
   pod 'Firebase/Messaging'
   ```

   Run:

   ```bash
   cd ios && pod install
   ```

### iOS VoIP Setup

1. **Enable Push Notifications**

   - Open Xcode project
   - Go to Target → Signing & Capabilities
   - Add **Push Notifications** capability
   - Add **Background Modes** capability
   - Enable: Voice over IP, Background fetch, Remote notifications

2. **Create VoIP Certificate**

   - Go to [Apple Developer](https://developer.apple.com)
   - Certificates → Create VoIP Services Certificate
   - Download and install certificate

3. **Update Info.plist**
   ```xml
   <key>UIBackgroundModes</key>
   <array>
     <string>audio</string>
     <string>voip</string>
     <string>fetch</string>
     <string>remote-notification</string>
   </array>
   ```

### Android Permissions

`android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_PHONE_STATE" />
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.READ_CONTACTS" />
<uses-permission android:name="android.permission.BIND_TELECOM_CONNECTION_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
```

### CallKeep Configuration

**iOS**: `ios/Podfile`

```ruby
pod 'RNCallKeep', :path => '../node_modules/react-native-callkeep'
```

**Android**: Already auto-linked

---

## 🧪 Testing

### Test Screen Features

The **CallTestScreen** provides:

1. **Status Dashboard**

   - Services initialization status
   - Current call state
   - FCM token display

2. **Test Actions**

   - ✅ **Simulate Incoming Call**: Shows native call UI immediately
   - ✅ **Test Background Call**: Minimize app, notification appears
   - ✅ **Make Outgoing Call**: Initiates outgoing call
   - ✅ **Test Twilio API**: Verifies backend connectivity

3. **Configuration**
   - Set phone numbers
   - Configure caller details
   - Toggle background calls

### Testing Background Calls

#### Android:

1. Open app → Test Screen
2. Click **"Test Background Call"**
3. Press **Home** button to minimize app
4. Wait 2-3 seconds
5. ✅ Notification appears with call UI

#### iOS:

1. Requires **VoIP certificate** and **production build**
2. Development: Use simulator with **"Simulate Incoming Call"**
3. Production: VoIP push will wake app from closed state

---

## 📡 Backend Integration

### Required Server Setup

Your backend needs to send push notifications when calls come in:

#### 1. Store Device Tokens

When user logs in, send FCM/VoIP token to server:

```typescript
// In your app
const token = await PushNotificationService.getFCMToken();
await fetch("https://autoworx.tech/api/user/device-token", {
  method: "POST",
  body: JSON.stringify({
    userId: "user123",
    token,
    platform: Platform.OS,
  }),
});
```

#### 2. Send Push on Incoming Call

When Twilio receives incoming call, server should send push:

**Update `twilio/incoming/route.ts`:**

```typescript
export async function POST(request: Request) {
  // ... existing code ...

  // Find user's device tokens
  const userTokens = await db.deviceToken.findMany({
    where: { userId: twilioCredentials.userId },
  });

  // Send FCM notification (Android)
  for (const device of userTokens.filter((d) => d.platform === "android")) {
    await sendFCMNotification(device.token, {
      type: "incoming_call",
      callUUID: uuidv4(),
      callSid,
      callerNumber: from,
      callerName: client.firstName + " " + client.lastName,
      twilioNumber: to,
    });
  }

  // Send VoIP notification (iOS)
  for (const device of userTokens.filter((d) => d.platform === "ios")) {
    await sendVoIPNotification(device.token, {
      type: "incoming_call",
      callUUID: uuidv4(),
      callSid,
      callerNumber: from,
      callerName: client.firstName + " " + client.lastName,
      twilioNumber: to,
    });
  }

  // ... rest of TwiML response ...
}
```

#### 3. FCM Notification Function

```typescript
import admin from "firebase-admin";

async function sendFCMNotification(token: string, data: any) {
  await admin.messaging().send({
    token,
    data: {
      type: data.type,
      callUUID: data.callUUID,
      callSid: data.callSid,
      callerNumber: data.callerNumber,
      callerName: data.callerName,
      twilioNumber: data.twilioNumber,
    },
    android: {
      priority: "high",
      notification: {
        channelId: "call",
        priority: "high",
      },
    },
  });
}
```

#### 4. VoIP Notification Function (iOS)

```typescript
import apn from "apn";

async function sendVoIPNotification(token: string, data: any) {
  const provider = new apn.Provider({
    token: {
      key: "./VoIPCert.p8",
      keyId: "YOUR_KEY_ID",
      teamId: "YOUR_TEAM_ID",
    },
    production: true,
  });

  const notification = new apn.Notification();
  notification.topic = "com.yourcompany.autoworx.voip";
  notification.payload = data;
  notification.pushType = "voip";

  await provider.send(notification, token);
}
```

---

## 🔍 How It Works

### Call Flow

#### Incoming Call (Background/Closed App):

1. **Twilio receives call** → Webhook to `/api/twilio/incoming`
2. **Server sends push notification** to user's device (FCM/VoIP)
3. **Device receives push** → Wakes up app in background
4. **CallKeep displays native UI** → Phone rings
5. **User answers** → App opens to ActiveCallScreen
6. **Call connects** via Twilio Voice SDK

#### Architecture:

```
Twilio Call → Server Webhook → Push Notification → Device
                                                      ↓
                                             CallKeep Native UI
                                                      ↓
                                              React Native App
                                                      ↓
                                            ActiveCallScreen
```

### Key Components:

1. **PushNotificationService**: Receives FCM/VoIP notifications
2. **CallManagerService**: Controls native call UI (CallKeep)
3. **TwilioApiService**: Communicates with your backend
4. **Call Screens**: React Native UI for active calls

---

## 📱 Platform Differences

### Android:

- Uses **FCM** (Firebase Cloud Messaging)
- Shows **full-screen notification** for calls
- Requires **foreground service** for reliability
- Works well in background, may need battery optimization disabled

### iOS:

- Uses **VoIP Push Notifications**
- **Guaranteed delivery** even when app killed
- **Instant wake-up** with native call UI
- Integrates with **system call history**
- Requires **production build** for VoIP testing

---

## 🐛 Troubleshooting

### Calls Not Received in Background

**Android:**

- Check battery optimization settings
- Verify FCM server key in backend
- Ensure notification permissions granted
- Check `google-services.json` is correct

**iOS:**

- Verify VoIP certificate is valid
- Check Bundle ID matches certificate
- Ensure production build (not development)
- Verify Background Modes enabled

### CallKeep Not Showing

- Check permissions granted
- Verify CallKeep initialization in app start
- Check Android: Phone account enabled
- Check iOS: CallKit entitlements

### Push Notifications Not Working

- Verify Firebase project setup
- Check device token sent to server
- Test with Firebase Console test message
- Check notification permissions

---

## 📊 Testing Checklist

- [ ] App receives calls when **in foreground**
- [ ] App receives calls when **in background**
- [ ] App receives calls when **completely closed**
- [ ] Native call UI appears (looks like phone call)
- [ ] Can answer/decline from notification
- [ ] Can answer/decline from lock screen
- [ ] Audio works during call
- [ ] Mute/speaker controls work
- [ ] Call history shows in system (iOS)
- [ ] Multiple calls handled correctly

---

## 🎯 Next Steps

1. **Add Twilio Voice SDK** for actual call audio

   ```bash
   npm install @twilio/voice-react-native-sdk
   ```

2. **Implement Call Recording** using Twilio's recording features

3. **Add Call History** using local database (SQLite/Realm)

4. **Implement Group Calls** for conference features

5. **Add Video Calls** using Twilio Video SDK

6. **Production Deployment**:
   - Setup production Firebase project
   - Configure VoIP certificates
   - Test on real devices
   - Submit to App Stores

---

## 📚 Resources

- [React Native CallKeep](https://github.com/react-native-webrtc/react-native-callkeep)
- [Firebase Cloud Messaging](https://rnfirebase.io/messaging/usage)
- [VoIP Push Notifications](https://github.com/react-native-webrtc/react-native-voip-push-notification)
- [Twilio Voice SDK](https://www.twilio.com/docs/voice/sdks)
- [Apple CallKit](https://developer.apple.com/documentation/callkit)

---

## 🎉 Conclusion

This setup demonstrates that **React Native CAN handle background calls** effectively, solving the PWA limitation. With proper push notification setup, your app will receive and handle incoming calls even when closed, providing a native phone call experience.

**Key Success Factors:**
✅ Firebase FCM for Android
✅ VoIP Push for iOS
✅ CallKeep for native UI
✅ Proper permissions and certificates
✅ Backend push notification integration

The test screen allows you to verify all functionality before connecting real Twilio calls!
