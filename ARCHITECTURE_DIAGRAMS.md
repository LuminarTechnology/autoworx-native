# 📊 Visual Architecture & Flow Diagrams

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    REACT NATIVE APP                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              UI Layer (Screens)                         │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  • CallTestScreen      (Testing Dashboard)             │    │
│  │  • IncomingCallScreen  (Incoming Call UI)              │    │
│  │  • ActiveCallScreen    (Active Call Controls)          │    │
│  │  • DialerScreen        (Number Pad)                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                          ↕                                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │           Service Layer (Business Logic)                │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  • TwilioApiService          → Backend APIs            │    │
│  │  • CallManagerService        → CallKeep/Native UI      │    │
│  │  • PushNotificationService   → FCM/VoIP                │    │
│  │  • AppInitService            → Initialization          │    │
│  └────────────────────────────────────────────────────────┘    │
│                          ↕                                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │            Native Layer (iOS/Android)                   │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  • CallKeep              → Native Call UI              │    │
│  │  • Firebase Messaging    → Push Notifications          │    │
│  │  • VoIP Push            → iOS Background Wake          │    │
│  │  • Notifee              → Advanced Notifications       │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Next.js)                             │
├─────────────────────────────────────────────────────────────────┤
│  • /api/twilio/incoming     → Incoming call webhook             │
│  • /api/twilio/receive      → Outgoing call handling            │
│  • /api/twilio/token        → Access token generation           │
│  • Push Notification Service → Send FCM/VoIP notifications      │
└─────────────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                               │
├─────────────────────────────────────────────────────────────────┤
│  • Twilio Voice API         → Voice calls & recording           │
│  • Firebase Cloud Messaging → Android push notifications        │
│  • Apple Push Service       → iOS VoIP push notifications       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Incoming Call Flow (Background/Closed App)

```
┌─────────────────────────────────────────────────────────────────┐
│                    INCOMING CALL FLOW                            │
└─────────────────────────────────────────────────────────────────┘

1️⃣ TWILIO RECEIVES CALL
   ┌────────────────────┐
   │ Customer calls     │
   │ +1-555-COMPANY     │
   └─────────┬──────────┘
             │
             ↓
   ┌────────────────────┐
   │ Twilio receives    │
   │ incoming call      │
   └─────────┬──────────┘
             │
             │
2️⃣ BACKEND WEBHOOK
             │
             ↓
   ┌────────────────────────────────────┐
   │ POST /api/twilio/incoming          │
   │                                    │
   │ • Find company credentials         │
   │ • Create ClientCall record         │
   │ • Get user device tokens           │
   │ • Send push notifications          │
   └─────────┬──────────────────────────┘
             │
             ├─────────────────────┬────────────────────┐
             │                     │                    │
             ↓                     ↓                    ↓
   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
   │ Android User      │  │ iOS User          │  │ Another User      │
   │ FCM Push          │  │ VoIP Push         │  │ FCM/VoIP Push     │
   └────────┬──────────┘  └────────┬──────────┘  └────────┬──────────┘
            │                      │                       │
            │                      │                       │
3️⃣ DEVICE WAKES UP (EVEN IF APP CLOSED!)
            │                      │                       │
            ↓                      ↓                       ↓
   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
   │ App Wakes        │  │ App Wakes         │  │ App Wakes         │
   │ (Background)     │  │ (Background)      │  │ (Background)      │
   └────────┬──────────┘  └────────┬──────────┘  └────────┬──────────┘
            │                      │                       │
            │                      │                       │
4️⃣ CALLKEEP DISPLAYS NATIVE UI
            │                      │                       │
            ↓                      ↓                       ↓
   ┌──────────────────────────────────────────────────────────────┐
   │              NATIVE CALL UI APPEARS                           │
   │  ┌────────────────────────────────────────────────────────┐  │
   │  │           📞 Incoming Call                              │  │
   │  │                                                         │  │
   │  │              [Customer Avatar]                          │  │
   │  │                                                         │  │
   │  │           John Doe                                      │  │
   │  │           +1-555-1234                                   │  │
   │  │                                                         │  │
   │  │     [Decline ❌]           [Answer ✅]                  │  │
   │  │                                                         │  │
   │  │  • Shows on lock screen                                │  │
   │  │  • Device rings                                        │  │
   │  │  • Looks like regular phone call                       │  │
   │  └────────────────────────────────────────────────────────┘  │
   └──────────────────────────────────────────────────────────────┘
            │                      │                       │
            │                      │                       │
5️⃣ USER INTERACTS
            │                      │                       │
            ├──────────┬───────────┴───────────┬───────────┤
            │          │                       │           │
            ↓          ↓                       ↓           ↓
    ┌────────────┐  ┌────────────┐    ┌────────────┐  ┌────────────┐
    │ Answer     │  │ Decline    │    │ Ignore     │  │ Message    │
    └──────┬─────┘  └──────┬─────┘    └──────┬─────┘  └──────┬─────┘
           │               │                 │               │
           │               │                 │               │
6️⃣ CALL HANDLING
           │               │                 │               │
           ↓               ↓                 ↓               ↓
    ┌────────────┐  ┌────────────┐    ┌────────────┐  ┌────────────┐
    │ App Opens  │  │ Call Ends  │    │ Notification│  │ SMS Sent   │
    │ Active     │  │ Status:    │    │ Stays      │  │ Call Ends  │
    │ Call       │  │ Declined   │    │ User can   │  │            │
    │ Screen     │  │            │    │ Call back  │  │            │
    └──────┬─────┘  └────────────┘    └────────────┘  └────────────┘
           │
           ↓
    ┌────────────────────────────────────────┐
    │      ACTIVE CALL SCREEN                │
    │  • Two-way audio via Twilio            │
    │  • Mute, Speaker, Keypad controls      │
    │  • Call duration timer                 │
    │  • End call button                     │
    └────────────────────────────────────────┘
```

---

## 📤 Outgoing Call Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   OUTGOING CALL FLOW                             │
└─────────────────────────────────────────────────────────────────┘

1️⃣ USER INITIATES CALL
   ┌────────────────────┐
   │ User opens dialer  │
   │ Enters number      │
   │ Presses call       │
   └─────────┬──────────┘
             │
             ↓
   ┌────────────────────────────────┐
   │ CallManagerService             │
   │ .startOutgoingCall()           │
   └─────────┬──────────────────────┘
             │
             │
2️⃣ NATIVE UI APPEARS
             │
             ↓
   ┌────────────────────────────────┐
   │ CallKeep Shows Native UI       │
   │ • "Calling..." status          │
   │ • Contact name/number          │
   │ • Cancel button                │
   └─────────┬──────────────────────┘
             │
             │
3️⃣ API CALL TO BACKEND
             │
             ↓
   ┌────────────────────────────────┐
   │ POST /api/twilio/receive       │
   │                                │
   │ From: client:user123           │
   │ To: +1-555-CLIENT              │
   └─────────┬──────────────────────┘
             │
             │
4️⃣ TWILIO DIALS NUMBER
             │
             ↓
   ┌────────────────────────────────┐
   │ Twilio initiates call          │
   │ • Rings client number          │
   │ • Returns TwiML                │
   │ • Starts recording             │
   └─────────┬──────────────────────┘
             │
             ├─────────────┬──────────────┐
             │             │              │
5️⃣ CALL STATES           │              │
             │             │              │
             ↓             ↓              ↓
   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
   │ Ringing      │ │ No Answer    │ │ Busy         │
   └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
          │                │                │
          ↓                ↓                ↓
   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
   │ Connected!   │ │ Voicemail    │ │ Call Failed  │
   └──────┬───────┘ └──────────────┘ └──────────────┘
          │
          │
6️⃣ ACTIVE CALL
          │
          ↓
   ┌────────────────────────────────┐
   │    ACTIVE CALL SCREEN          │
   │  • Two-way audio               │
   │  • Duration timer              │
   │  • Mute/Speaker controls       │
   │  • Recording indicator         │
   └────────────────────────────────┘
```

---

## 🧪 Test Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     TEST SCREEN FLOW                             │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────┐
                    │ CallTestScreen      │
                    │ (Main Dashboard)    │
                    └──────────┬──────────┘
                               │
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ↓                     ↓                     ↓
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Simulate         │  │ Test Background  │  │ Make Outgoing    │
│ Incoming Call    │  │ Call             │  │ Call             │
└────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
         │                     │                     │
         │                     │                     │
         ↓                     ↓                     ↓
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ CallKeep         │  │ User minimizes   │  │ CallKeep         │
│ displays         │  │ app              │  │ starts           │
│ incoming call    │  │                  │  │ outgoing call    │
│ immediately      │  │ Wait 2-3 sec...  │  │                  │
└────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
         │                     │                     │
         │                     ↓                     │
         │            ┌──────────────────┐          │
         │            │ Notification     │          │
         │            │ appears          │          │
         │            │ CallKeep shows   │          │
         │            └────────┬─────────┘          │
         │                     │                     │
         ├─────────────────────┴─────────────────────┤
         │                                           │
         ↓                                           ↓
┌──────────────────────────────────────────────────────────┐
│         User Answers → IncomingCallScreen                │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ↓
┌──────────────────────────────────────────────────────────┐
│              ActiveCallScreen                             │
│  • Call duration timer                                   │
│  • Mute/Speaker/Keypad controls                          │
│  • End call button                                       │
└────────────────────────┬─────────────────────────────────┘
                         │
                         ↓
                  ┌──────────────┐
                  │ Call Ended   │
                  │ Back to Test │
                  │ Screen       │
                  └──────────────┘
```

---

## 🔐 Service Layer Interaction

```
┌─────────────────────────────────────────────────────────────────┐
│                 SERVICE LAYER ARCHITECTURE                       │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────┐
                    │  App Starts         │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │ AppInitService      │
                    │ .initialize()       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ↓                ↓                ↓
   ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
   │PushNotification   │ │CallManager        │ │Request            │
   │Service.init()     │ │Service.init()     │ │Permissions        │
   │                   │ │                   │ │                   │
   │• Setup FCM        │ │• Setup CallKeep   │ │• Microphone       │
   │• Setup VoIP       │ │• Event listeners  │ │• Phone            │
   │• Get tokens       │ │• Check account    │ │• Notifications    │
   └────────┬──────────┘ └────────┬──────────┘ └────────┬──────────┘
            │                     │                     │
            └─────────────────────┴─────────────────────┘
                                  │
                                  ↓
                       ┌────────────────────┐
                       │ Services Ready     │
                       │ ✅ Initialized     │
                       └────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│              SERVICE INTERACTIONS (INCOMING CALL)                │
└─────────────────────────────────────────────────────────────────┘

   Push Arrives
        │
        ↓
┌──────────────────────────────────────────┐
│ PushNotificationService                  │
│ • onBackgroundMessage()                  │
│ • Parse call data                        │
└────────────────┬─────────────────────────┘
                 │
                 ↓
┌──────────────────────────────────────────┐
│ CallManagerService                       │
│ • displayIncomingCall()                  │
│ • Show CallKeep UI                       │
└────────────────┬─────────────────────────┘
                 │
                 │ User Answers
                 │
                 ↓
┌──────────────────────────────────────────┐
│ CallManagerService                       │
│ • emit('answerCall')                     │
│ • reportCallConnected()                  │
└────────────────┬─────────────────────────┘
                 │
                 ↓
┌──────────────────────────────────────────┐
│ ActiveCallScreen                         │
│ • Listen to events                       │
│ • Update UI                              │
│ • Start duration timer                   │
└────────────────┬─────────────────────────┘
                 │
                 │ During Call
                 │
                 ↓
┌──────────────────────────────────────────┐
│ TwilioApiService                         │
│ • getCallState()                         │
│ • Update call status                     │
└──────────────────────────────────────────┘
```

---

## 🎯 Data Flow: Push Notification Payload

```
┌─────────────────────────────────────────────────────────────────┐
│               PUSH NOTIFICATION DATA STRUCTURE                   │
└─────────────────────────────────────────────────────────────────┘

Backend Sends:
{
  "type": "incoming_call",
  "callUUID": "abc-123-def-456",
  "callSid": "CAxxxxxxxxxxxxxxxx",
  "callerNumber": "+15551234567",
  "callerName": "John Doe",
  "twilioNumber": "+15559876543",
  "companyId": "company-123"
}
        │
        ↓
Android (FCM):
{
  "data": { ...above... },
  "android": {
    "priority": "high",
    "notification": {
      "channelId": "call",
      "priority": "high"
    }
  }
}
        │
        ↓
iOS (VoIP):
{
  "aps": {
    "alert": "Incoming call",
    "sound": "default"
  },
  "callData": { ...above... }
}
        │
        ↓
React Native App Receives:
• PushNotificationService parses
• Extracts callUUID, callerNumber, etc.
• Passes to CallManagerService
• CallKeep displays with this data
```

---

## 📊 State Management

```
┌─────────────────────────────────────────────────────────────────┐
│                      CALL STATE MACHINE                          │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────┐
                    │    IDLE     │
                    └──────┬──────┘
                           │
           ┌───────────────┼───────────────┐
           │                               │
    Incoming Call                   Outgoing Call
           │                               │
           ↓                               ↓
    ┌─────────────┐                ┌─────────────┐
    │  INCOMING   │                │  OUTGOING   │
    │  RINGING    │                │   DIALING   │
    └──────┬──────┘                └──────┬──────┘
           │                               │
      User Answers                    Call Connects
           │                               │
           └───────────────┬───────────────┘
                           │
                           ↓
                    ┌─────────────┐
                    │   ACTIVE    │
                    │  CONNECTED  │
                    └──────┬──────┘
                           │
                    Call Ends
                           │
                           ↓
                    ┌─────────────┐
                    │   ENDING    │
                    └──────┬──────┘
                           │
                    Cleanup
                           │
                           ↓
                    ┌─────────────┐
                    │    IDLE     │
                    └─────────────┘
```

---

## 🎨 UI Component Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                    UI COMPONENT TREE                             │
└─────────────────────────────────────────────────────────────────┘

App
└── RootLayout (_layout.tsx)
    ├── AppInitService.initialize()
    │
    └── TabNavigator
        └── Call Tab (call.tsx)
            │
            ├── DialerScreen
            │   ├── NumberPad
            │   ├── CallButton
            │   └── TestScreenButton ← NEW!
            │
            ├── IncomingCallScreen
            │   ├── CallerAvatar
            │   ├── CallerInfo
            │   ├── AnswerButton
            │   └── DeclineButton
            │
            ├── ActiveCallScreen
            │   ├── CallHeader
            │   │   ├── Avatar
            │   │   ├── Name
            │   │   └── Duration
            │   ├── ControlGrid
            │   │   ├── MuteButton
            │   │   ├── SpeakerButton
            │   │   ├── KeypadButton
            │   │   └── ...more
            │   └── EndCallButton
            │
            └── CallTestScreen ← NEW!
                ├── StatusSection
                │   ├── ServicesStatus
                │   ├── FCMToken
                │   └── CallState
                ├── ConfigSection
                │   ├── PhoneInputs
                │   └── Settings
                ├── TestActions
                │   ├── SimulateIncoming
                │   ├── TestBackground
                │   ├── MakeOutgoing
                │   └── TestAPI
                └── Instructions
```

---

## 🌐 Network Request Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    API REQUEST FLOW                              │
└─────────────────────────────────────────────────────────────────┘

React Native App                 Backend API              Twilio
      │                              │                       │
      │  GET /api/twilio/token       │                       │
      ├─────────────────────────────>│                       │
      │                              │  Generate JWT         │
      │         JWT Token            │                       │
      │<─────────────────────────────┤                       │
      │                              │                       │
      │  POST /api/twilio/receive    │                       │
      │  (Make outgoing call)        │                       │
      ├─────────────────────────────>│                       │
      │                              │  POST Twilio API      │
      │                              ├──────────────────────>│
      │                              │  Start Call           │
      │         TwiML Response       │<──────────────────────┤
      │<─────────────────────────────┤                       │
      │                              │                       │
      │                              │  Incoming Call        │
      │                              │<──────────────────────┤
      │                              │  Webhook              │
      │                              │                       │
      │  Push Notification           │                       │
      │<─────────────────────────────┤                       │
      │                              │                       │
      │  CallKeep answers            │                       │
      │                              │                       │
      │  GET /api/twilio/call-state  │                       │
      ├─────────────────────────────>│                       │
      │         Call Status          │                       │
      │<─────────────────────────────┤                       │
      │                              │                       │
```

---

This visual documentation provides clear understanding of:

- System architecture
- Call flows (incoming/outgoing)
- Test procedures
- Service interactions
- State management
- UI hierarchy
- Network communications

Use these diagrams for presentations, onboarding, or technical discussions!
