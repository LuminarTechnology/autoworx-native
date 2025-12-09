/**
 * Native Module Availability Checker
 * Checks if native modules are available (dev build vs Expo Go)
 */

export const isNativeModuleAvailable = (moduleName: string): boolean => {
  try {
    switch (moduleName) {
      case "notifee":
        require("@notifee/react-native");
        return true;
      case "firebase":
        require("@react-native-firebase/messaging");
        return true;
      case "callkeep":
        require("react-native-callkeep");
        return true;
      case "voip":
        require("react-native-voip-push-notification");
        return true;
      case "twilio":
        require("@twilio/voice-react-native-sdk");
        return true;
      default:
        return false;
    }
  } catch (error) {
    console.warn(`Native module ${moduleName} not available:`, error);
    return false;
  }
};

export const isDevBuild = (): boolean => {
  // Check if any native module is available
  return (
    isNativeModuleAvailable("notifee") ||
    isNativeModuleAvailable("firebase") ||
    isNativeModuleAvailable("callkeep")
  );
};

export const showDevBuildWarning = () => {
  console.warn(`
  ⚠️  NATIVE MODULES NOT AVAILABLE ⚠️

  This app requires native modules that are not available in Expo Go.

  To test call functionality, you need to:
  1. Run: npx expo prebuild
  2. Run: npx expo run:android (or run:ios)

  Native modules required:
  - @notifee/react-native (notifications)
  - @react-native-firebase/messaging (push notifications)
  - react-native-callkeep (native call UI)
  - @twilio/voice-react-native-sdk (voice calls)

  The app will run in demo mode without these features.
  `);
};
