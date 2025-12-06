import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../style/communication.style";

type ButtonCircleProps = {
  icon: React.ComponentType<{ size: number; color: string }>;
  color?: string;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  label?: string;
};

const ButtonCircle = ({
  icon: Icon,
  color = "#374151",
  onClick,
  size = "md",
  active = false,
  label,
}: ButtonCircleProps) => {
  const sizeMap = {
    sm: 48,
    md: 64,
    lg: 80,
  };

  const buttonSize = sizeMap[size];
  const iconSize = size === "lg" ? 32 : 24;

  // Styles based on active state
  const backgroundColor = active ? "#FFFFFF" : color;
  const iconColor = active ? "#111827" : "#FFFFFF";

  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity
        onPress={onClick}
        style={[
          styles.circleButton,
          {
            width: buttonSize,
            height: buttonSize,
            borderRadius: buttonSize / 2,
            backgroundColor: backgroundColor,
          },
        ]}
        activeOpacity={0.7}
      >
        <Icon size={iconSize} color={iconColor} />
      </TouchableOpacity>
      {label && <Text style={styles.buttonLabel}>{label}</Text>}
    </View>
  );
};

export default ButtonCircle;
