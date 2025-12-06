import { styles } from "@/src/style/communication.style";
import { Delete, Grid3x3, Phone, User } from "lucide-react-native";
import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type DialerScreenProps = {
  onCall: (number: string) => void;
  onSimulateIncoming?: () => void;
};

const DialerScreen = ({ onCall, onSimulateIncoming }: DialerScreenProps) => {
  const [number, setNumber] = useState("");

  const handlePress = (digit: string) => {
    if (number.length < 15) {
      setNumber(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setNumber(prev => prev.slice(0, -1));
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  const letters = {
    "2": "ABC",
    "3": "DEF",
    "4": "GHI",
    "5": "JKL",
    "6": "MNO",
    "7": "PQRS",
    "8": "TUV",
    "9": "WXYZ",
  };

  return (
    <View style={[styles.screenContainer, styles.lightBg]}>
      {/* Display Area */}
      <View style={styles.displayArea}>
        <Text style={styles.numberDisplay}>{number}</Text>
        {number !== "" && (
          <TouchableOpacity onPress={() => setNumber("")}>
            <Text style={styles.addToContactText}>Add to Contacts</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Keypad */}
      <View style={styles.keypadContainer}>
        {keys.map(key => (
          <TouchableOpacity
            key={key}
            onPress={() => handlePress(key)}
            style={styles.keyButton}
          >
            <Text style={styles.keyText}>{key}</Text>
            {letters[key as keyof typeof letters] && (
              <Text style={styles.keySubText}>
                {letters[key as keyof typeof letters]}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <View style={styles.actionCol}>
          <TouchableOpacity
            onPress={onSimulateIncoming}
            style={styles.simulateButton}
          >
            <Text style={styles.simulateText}>Simulate{"\n"}Incoming</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionCol}>
          <TouchableOpacity
            onPress={() => number && onCall(number)}
            disabled={!number}
            style={[
              styles.callButton,
              { backgroundColor: number ? "#22C55E" : "#E5E7EB" },
            ]}
          >
            <Phone size={32} color={number ? "#FFFFFF" : "#9CA3AF"} />
          </TouchableOpacity>
        </View>

        <View style={styles.actionCol}>
          {number !== "" && (
            <TouchableOpacity
              onPress={handleDelete}
              style={styles.deleteButton}
            >
              <Delete size={28} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        <View style={styles.navItem}>
          <Grid3x3 size={24} color="#3B82F6" />
          <Text style={[styles.navText, { color: "#3B82F6" }]}>Keypad</Text>
        </View>
        <View style={styles.navItem}>
          <User size={24} color="#9CA3AF" />
          <Text style={[styles.navText, { color: "#9CA3AF" }]}>Contacts</Text>
        </View>
      </View>
    </View>
  );
};

export default DialerScreen;
