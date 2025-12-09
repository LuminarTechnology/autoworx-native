# Android Development Setup for Twilio Voice SDK

## The Twilio Voice SDK requires a **development build**, not Expo Go.

### Option 1: Use EAS Build (Recommended - No Android SDK needed)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Configure EAS
eas build:configure

# Build development APK (installs on device)
eas build --profile development --platform android

# After build completes, install on your Android device
```

### Option 2: Build Locally (Requires Android SDK)

#### 1. Install Android Studio

- Download from: https://developer.android.com/studio
- Install Android SDK (API 34 or higher)
- Install Android SDK Build-Tools
- Install Android SDK Platform-Tools (includes adb)

#### 2. Set Environment Variables

```bash
# Add to ~/.bashrc or ~/.zshrc
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

#### 3. Build and Run

```bash
# Generate native Android project (already done)
npx expo prebuild

# Build and run on connected device/emulator
npx expo run:android
```

### Option 3: Use Physical Device via Network (No SDK needed)

```bash
# Install the development build APK from EAS on your phone
# Then connect via network:
npx expo start --dev-client

# Scan QR with development build app (not Expo Go)
```

## Current Status

- ✅ Prebuild completed
- ❌ Android SDK not installed
- ✅ Can test UI in Expo Go (native features won't work)
- ⏳ Need EAS Build or Android SDK for full Twilio Voice functionality

## Recommended Next Steps

1. Use **EAS Build** to create a development APK (easiest, no Android SDK needed)
2. Install the APK on your Android device
3. Test Twilio Voice SDK with real calls
