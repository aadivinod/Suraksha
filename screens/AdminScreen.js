// screens/AdminScreen.js
import React from "react";
import { View, Text, StyleSheet, Button } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ChatScreen from "./ChatScreen";

const Stack = createNativeStackNavigator();

// The main admin landing UI
function AdminHome({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Screen</Text>

      {/* Quick action: open default group chat */}
      <View style={{ marginTop: 16, width: 220 }}>
        <Button
          title="Open Communication"
          onPress={() => navigation.navigate("Chat", { groupId: "default-group" })}
        />
      </View>
    </View>
  );
}

// AdminScreen now returns its own nested Stack
export default function AdminScreen() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AdminHome"
        component={AdminHome}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: "Group Chat", headerShown: false }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f90000",
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
  },
});
