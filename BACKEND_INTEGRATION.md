/\*\*

- Backend Integration Example
- Add this to your Next.js API routes to send push notifications for incoming calls
  \*/

import admin from 'firebase-admin';

// Initialize Firebase Admin (do this once in your app)
if (!admin.apps.length) {
admin.initializeApp({
credential: admin.credential.cert({
projectId: process.env.FIREBASE_PROJECT_ID,
clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
}),
});
}

// ============================================
// 1. Store Device Tokens
// ============================================

// Create endpoint to receive device tokens from mobile app
export async function POST_SaveDeviceToken(request: Request) {
const { userId, token, platform } = await request.json();

await db.deviceToken.upsert({
where: {
userId_platform: { userId, platform }
},
create: {
userId,
token,
platform,
active: true,
},
update: {
token,
active: true,
},
});

return { success: true };
}

// ============================================
// 2. Send Push Notification on Incoming Call
// ============================================

// Update your existing twilio/incoming/route.ts
export async function POST_TwilioIncoming(request: Request) {
const formData = await request.formData();
const from = formData.get("From") as string;
const to = formData.get("To") as string;
const callSid = formData.get("CallSid") as string;

// Find Twilio credentials and user
const twilioCredentials = await db.twilioCredentials.findFirst({
where: {
phoneNumber: {
contains: to.replace("+", ""),
},
},
include: {
company: {
include: {
users: true, // Get all users for this company
},
},
},
});

if (!twilioCredentials) {
return NextResponse.json({ error: "Credentials not found" }, { status: 400 });
}

// Find or create client
let client = await db.client.findFirst({
where: {
companyId: twilioCredentials.companyId,
mobile: { contains: from.replace("+", "") },
},
});

if (!client) {
client = await db.client.create({
data: {
firstName: "Unknown",
lastName: "Caller",
mobile: from,
companyId: twilioCredentials.companyId,
},
});
}

// Create call record
const callId = callSid || uuidv4();
await db.clientCall.create({
data: {
callSid: callId,
from,
to,
status: "ringing",
direction: "inbound",
sentBy: "Client",
companyId: twilioCredentials.companyId,
clientId: client.id,
},
});

// ============================================
// 🔔 SEND PUSH NOTIFICATIONS TO ALL COMPANY USERS
// ============================================

const callUUID = uuidv4(); // Unique ID for this call
const callerName = `${client.firstName} ${client.lastName}`;

// Get all active device tokens for company users
const deviceTokens = await db.deviceToken.findMany({
where: {
userId: {
in: twilioCredentials.company.users.map(u => u.id),
},
active: true,
},
});

// Send notifications to all devices
await Promise.all(
deviceTokens.map(device =>
sendPushNotification({
token: device.token,
platform: device.platform,
callData: {
type: 'incoming_call',
callUUID,
callSid: callId,
callerNumber: from,
callerName,
twilioNumber: to,
},
})
)
);

// Return TwiML to Twilio
const voiceResponse = new twiml.VoiceResponse();
voiceResponse.dial(
{
callerId: to,
record: "record-from-answer",
recordingStatusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/call-recording?callId=${callId}`,
},
twilioCredentials.phoneNumber
);

return new Response(voiceResponse.toString(), {
headers: { "Content-Type": "text/xml" },
});
}

// ============================================
// 3. Send Push Notification Function
// ============================================

interface PushNotificationData {
token: string;
platform: 'ios' | 'android';
callData: {
type: 'incoming_call';
callUUID: string;
callSid: string;
callerNumber: string;
callerName: string;
twilioNumber: string;
};
}

async function sendPushNotification({ token, platform, callData }: PushNotificationData) {
try {
if (platform === 'android') {
// Android: Send FCM notification
await admin.messaging().send({
token,
data: {
type: callData.type,
callUUID: callData.callUUID,
callSid: callData.callSid,
callerNumber: callData.callerNumber,
callerName: callData.callerName,
twilioNumber: callData.twilioNumber,
},
android: {
priority: 'high',
notification: {
channelId: 'call',
priority: 'high',
sound: 'default',
tag: callData.callUUID,
},
},
});
console.log(`✅ Android push sent to ${token.substring(0, 20)}...`);

    } else if (platform === 'ios') {
      // iOS: Send VoIP notification via APNs
      // Note: For VoIP, you need to use APNs directly, not FCM
      await sendVoIPNotification(token, callData);
      console.log(`✅ iOS VoIP push sent to ${token.substring(0, 20)}...`);
    }

} catch (error) {
console.error(`❌ Failed to send push to ${platform}:`, error);
}
}

// ============================================
// 4. iOS VoIP Notification (Using APNs)
// ============================================

import apn from 'apn';

let apnProvider: apn.Provider | null = null;

function getAPNProvider() {
if (!apnProvider) {
apnProvider = new apn.Provider({
token: {
key: process.env.APNS_KEY_PATH || './certs/AuthKey.p8',
keyId: process.env.APNS_KEY_ID!,
teamId: process.env.APNS_TEAM_ID!,
},
production: process.env.NODE_ENV === 'production',
});
}
return apnProvider;
}

async function sendVoIPNotification(deviceToken: string, callData: any) {
const provider = getAPNProvider();

const notification = new apn.Notification();
notification.topic = `${process.env.APNS_BUNDLE_ID}.voip`; // e.g., 'com.yourcompany.autoworx.voip'
notification.pushType = 'voip';
notification.payload = callData;
notification.priority = 10; // High priority

const result = await provider.send(notification, deviceToken);

if (result.failed.length > 0) {
console.error('VoIP notification failed:', result.failed);
throw new Error('VoIP notification failed');
}

return result;
}

// ============================================
// 5. Database Schema (Prisma)
// ============================================

/\*\*

- Add this to your schema.prisma:
-
- model DeviceToken {
- id String @id @default(cuid())
- userId String
- token String
- platform String // 'ios' or 'android'
- active Boolean @default(true)
- createdAt DateTime @default(now())
- updatedAt DateTime @updatedAt
-
- user User @relation(fields: [userId], references: [id], onDelete: Cascade)
-
- @@unique([userId, platform])
- @@index([userId])
- }
  \*/

// ============================================
// 6. Environment Variables
// ============================================

/\*\*

- Add to your .env:
-
- # Firebase Admin SDK
- FIREBASE_PROJECT_ID=your-project-id
- FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
- FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
-
- # Apple Push Notification Service (for iOS VoIP)
- APNS_KEY_PATH=./certs/AuthKey_XXXXXXXXXX.p8
- APNS_KEY_ID=XXXXXXXXXX
- APNS_TEAM_ID=XXXXXXXXXX
- APNS_BUNDLE_ID=com.yourcompany.autoworx
  \*/

// ============================================
// 7. Install Required Packages
// ============================================

/\*\*

- npm install firebase-admin apn
-
- Add types:
- npm install --save-dev @types/apn
  \*/

// ============================================
// 8. Test Endpoint
// ============================================

export async function POST_TestPushNotification(request: Request) {
const { userId } = await request.json();

// Get user's device tokens
const tokens = await db.deviceToken.findMany({
where: { userId, active: true },
});

const testCallData = {
type: 'incoming_call' as const,
callUUID: uuidv4(),
callSid: `CA${Date.now()}`,
callerNumber: '+1234567890',
callerName: 'Test Caller',
twilioNumber: '+0987654321',
};

// Send test notifications
const results = await Promise.allSettled(
tokens.map(token =>
sendPushNotification({
token: token.token,
platform: token.platform as 'ios' | 'android',
callData: testCallData,
})
)
);

return {
success: true,
sent: results.filter(r => r.status === 'fulfilled').length,
failed: results.filter(r => r.status === 'rejected').length,
};
}

// ============================================
// 9. Usage in Mobile App
// ============================================

/\*\*

- In your React Native app, send device token when user logs in:
-
- import PushNotificationService from '@/src/services/push-notification.service';
-
- // After user logs in
- const token = await PushNotificationService.getFCMToken();
-
- await fetch('https://autoworx.tech/api/user/device-token', {
- method: 'POST',
- headers: { 'Content-Type': 'application/json' },
- body: JSON.stringify({
-     userId: currentUser.id,
-     token,
-     platform: Platform.OS,
- }),
- });
  \*/

// ============================================
// 10. Testing
// ============================================

/\*\*

- Test with cURL:
-
- # Test push notification
- curl -X POST https://autoworx.tech/api/test/push-notification \
- -H "Content-Type: application/json" \
- -d '{"userId":"user-id-here"}'
-
- # Simulate incoming call
- curl -X POST https://autoworx.tech/api/twilio/incoming \
- -d "From=+1234567890" \
- -d "To=+0987654321" \
- -d "CallSid=CAxxxxxxxxxxxxxxxx"
  \*/

export default {
POST_SaveDeviceToken,
POST_TwilioIncoming,
POST_TestPushNotification,
sendPushNotification,
sendVoIPNotification,
};
