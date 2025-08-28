// screens/AdminScreen.js
import React, { useState } from "react";
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Alert, ActivityIndicator, Button
} from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import ChatScreen from "./ChatScreen";
import { auth } from "../firebase"; // using your existing web SDK auth

const Stack = createNativeStackNavigator();

// change once here
const API_BASE = __DEV__ ? "http://192.168.1.107:5000" : "https://api.yourdomain.com";

function AdminHome({ navigation }) {
  // Register form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("inspector"); // admin | inspector | constable
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !role) {
      Alert.alert("Error", "Please fill in email, password and role");
      return;
    }
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");

      const idToken = await user.getIdToken(true);

      const res = await fetch(`${API_BASE}/api/admin/users`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, role }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to register user");
      }

      const data = await res.json();
      Alert.alert("Success", `User created (UID: ${data.uid})`);
      setName(""); setEmail(""); setPassword(""); setRole("inspector");
    } catch (e) {
      console.log("Register Error:", e);
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin</Text>

      {/* Register User Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Register New User</Text>

        <TextInput
          style={styles.input}
          placeholder="Name (optional)"
          placeholderTextColor="#94a3b8"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Temporary Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {/* Simple role selector */}
        <View style={styles.roleRow}>
          {["admin", "inspector", "constable"].map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRole(r)}
              style={[styles.roleChip, role === r && styles.roleChipActive]}
            >
              <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.btnDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <View style={styles.btnContent}>
              <Text style={styles.btnText}>Create User</Text>
              <Ionicons name="person-add" size={18} color="#fff" style={{ marginLeft: 6 }} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Communication shortcut */}
      <View style={{ marginTop: 16, width: 240 }}>
        <Button
          title="Open Communication"
          onPress={() => navigation.navigate("Chat", { groupId: "default-group" })}
        />
      </View>
    </View>
  );
}

export default function AdminScreen() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AdminHome"
        component={AdminHome}
        options={{ title: "Admin", headerShown: true }}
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
  container: { flex: 1, padding: 16, backgroundColor: "#f8fafc" },
  title: { fontSize: 26, fontWeight: "bold", color: "#0f172a", marginBottom: 12 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", color: "#0f172a", marginBottom: 10 },

  input: {
    borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8,
    padding: 12, marginBottom: 10, backgroundColor: "#fff", color: "#0f172a",
  },

  roleRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 8 },
  roleChip: {
    borderWidth: 1, borderColor: "#cbd5e1",
    paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#fff",
  },
  roleChipActive: { backgroundColor: "#3b82f6", borderColor: "#3b82f6" },
  roleText: { color: "#334155", fontSize: 14 },
  roleTextActive: { color: "#fff", fontWeight: "600" },

  primaryBtn: {
    marginTop: 8, backgroundColor: "#3b82f6", borderRadius: 8,
    paddingVertical: 12, alignItems: "center", justifyContent: "center",
  },
  btnDisabled: { opacity: 0.6 },
  btnContent: { flexDirection: "row", alignItems: "center" },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
