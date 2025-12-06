import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  screenContainer: {
    flex: 1,
  },
  lightBg: {
    backgroundColor: "#FFFFFF",
  },
  darkBg: {
    backgroundColor: "#111827",
  },
  safeArea: {
    flex: 1,
  },

  // Dialer Screen
  displayArea: {
    height: "25%",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 20,
  },
  numberDisplay: {
    fontSize: 36,
    fontWeight: "300",
    color: "#000",
    marginBottom: 8,
    letterSpacing: 2,
  },
  addToContactText: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "500",
  },
  keypadContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  keyButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    margin: 10,
  },
  keyText: {
    fontSize: 28,
    fontWeight: "400",
    color: "#000",
  },
  keySubText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 2,
    marginTop: -2,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 60,
    marginTop: 10,
    marginBottom: 20,
  },
  actionCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  callButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    padding: 10,
  },
  simulateButton: {
    backgroundColor: "#F3F4F6",
    padding: 8,
    borderRadius: 8,
  },
  simulateText: {
    fontSize: 10,
    color: "#9CA3AF",
    textAlign: "center",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    marginTop: "auto",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },

  // Incoming Call Screen
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(17, 24, 39, 0.85)",
  },
  incomingContent: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  callerInfo: {
    alignItems: "center",
    marginTop: 40,
  },
  largeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#4B5563",
  },
  callerName: {
    fontSize: 32,
    fontWeight: "300",
    color: "white",
    marginBottom: 8,
  },
  callerNumber: {
    fontSize: 20,
    color: "#D1D5DB",
    letterSpacing: 1,
  },
  callLabel: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
  },
  incomingActions: {
    width: "100%",
    paddingBottom: 40,
  },
  incomingOptionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  optionText: {
    color: "#D1D5DB",
    fontSize: 14,
  },
  incomingButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 30,
  },
  largeCircleButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  actionLabelContainer: {
    alignItems: "center",
    gap: 12,
  },
  actionLabel: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    marginTop: 8,
  },

  // Active Call Screen
  activeCallContent: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 40,
  },
  activeHeader: {
    alignItems: "center",
    marginBottom: "auto",
  },
  activeName: {
    fontSize: 28,
    fontWeight: "500",
    color: "white",
    marginBottom: 8,
  },
  activeStatus: {
    fontSize: 16,
    color: "#D1D5DB",
    fontWeight: "300",
    letterSpacing: 0.5,
  },
  mediumAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  controlsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 320,
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 60,
  },
  disabledControls: {
    opacity: 0.5,
  },
  endCallContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
  buttonContainer: {
    alignItems: "center",
    width: 90,
    marginVertical: 10,
  },
  circleButton: {
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 8,
  },
  buttonLabel: {
    color: "#D1D5DB",
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  gradientBg: {
    backgroundColor: "#111827", // Simplified for react native without linear-gradient package
  },
});
