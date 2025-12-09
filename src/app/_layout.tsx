import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/src/hooks/use-color-scheme";
import AppInitService from "@/src/services/app-init.service";
import { isDevBuild, showDevBuildWarning } from "@/src/utils/native-check";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    // Check if running in dev build or Expo Go
    if (!isDevBuild()) {
      showDevBuildWarning();
    }

    // Initialize app services on mount
    AppInitService.initialize().catch((error) => {
      console.error("Failed to initialize app:", error);
    });
  }, []);

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
        <Stack.Screen
          name="screens/communication/CallTestScreen"
          options={{ headerShown: true, title: "Call Testing" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
