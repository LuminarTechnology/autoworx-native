/**
 * App Initialization Service
 * Initialize all services when app starts
 */

import CallManagerService from "./call-manager.service";
import PushNotificationService from "./push-notification.service";

class AppInitService {
  private initialized = false;

  async initialize() {
    if (this.initialized) {
      console.log("⚠️ App already initialized");
      return;
    }

    console.log("🚀 Initializing app services...");

    try {
      // Initialize push notifications (must be first for iOS VoIP)
      await PushNotificationService.initialize();
      console.log("✅ Push notification service initialized");

      // Initialize call manager
      await CallManagerService.initialize();
      console.log("✅ Call manager initialized");

      // Request necessary permissions
      await CallManagerService.requestPermissions();
      console.log("✅ Permissions requested");

      this.initialized = true;
      console.log("✅ App initialization complete");
    } catch (error) {
      console.error("❌ App initialization failed:", error);
      throw error;
    }
  }

  isInitialized() {
    return this.initialized;
  }
}

export default new AppInitService();
