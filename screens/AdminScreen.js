"use client"

import { useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import ChatScreen from "./ChatScreen"
import { auth } from "../firebase"
import Constants from "expo-constants"

const Stack = createNativeStackNavigator()
const API_BASE = Constants.manifest?.developmentMode ? "http://192.168.1.100:5000" : "https://api.yourdomain.com"

function AdminHome({ navigation }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "inspector",
  })
  const [loading, setLoading] = useState(false)

  // Fix: Use a single state update function to prevent keyboard issues
  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleRegister = async () => {
    if (!formData.email || !formData.password || !formData.role) {
      Alert.alert("Error", "Please fill in email, password and role")
      return
    }
    setLoading(true)
    try {
      const user = auth.currentUser
      if (!user) throw new Error("Not authenticated")
      const idToken = await user.getIdToken(true)
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error("Failed to register user")
      const data = await res.json()
      Alert.alert("Success", `User created!\nUID: ${data.uid}`)
      setFormData({ name: "", email: "", password: "", role: "inspector" })
    } catch (e) {
      Alert.alert("Error", e.message)
    } finally {
      setLoading(false)
    }
  }

  const GlassCard = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      {/* Header */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={24} color="white" />
          </LinearGradient>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Admin Panel</Text>
            <Text style={styles.headerSubtitle}>System Administration</Text>
          </View>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              Alert.alert("Logout", "Are you sure?", [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Logout",
                  onPress: () => {
                    auth.signOut()
                    navigation.replace("Login")
                  },
                },
              ])
            }}
          >
            <Ionicons name="log-out-outline" size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* User Registration */}
        <GlassCard>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.cardIcon}>
              <Ionicons name="person-add" size={18} color="white" />
            </LinearGradient>
            <Text style={styles.cardTitle}>Register New User</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Full Name (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter full name"
              placeholderTextColor="#64748b"
              value={formData.name}
              onChangeText={(text) => updateField("name", text)}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter email address"
              placeholderTextColor="#64748b"
              value={formData.email}
              onChangeText={(text) => updateField("email", text)}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Temporary Password *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter temporary password"
              placeholderTextColor="#64748b"
              value={formData.password}
              onChangeText={(text) => updateField("password", text)}
              secureTextEntry
              returnKeyType="done"
            />
          </View>

          <View style={styles.roleContainer}>
            <Text style={styles.roleLabel}>User Role</Text>
            <View style={styles.roleRow}>
              {[
                { key: "admin", label: "Admin", color: "#ef4444" },
                { key: "inspector", label: "Inspector", color: "#6366f1" },
                { key: "constable", label: "Constable", color: "#10b981" },
              ].map((r) => (
                <TouchableOpacity
                  key={r.key}
                  onPress={() => updateField("role", r.key)}
                  style={[styles.roleChip, formData.role === r.key && { backgroundColor: r.color }]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.roleText, formData.role === r.key && styles.roleTextActive]}>{r.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.registerBtn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={loading ? ["#64748b", "#475569"] : ["#10b981", "#059669"]}
              style={styles.btnGradient}
            >
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Ionicons name="person-add-outline" size={18} color="white" />
                  <Text style={styles.btnText}>Create User</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </GlassCard>

        {/* Communication Section */}
        <GlassCard>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#8b5cf6", "#7c3aed"]} style={styles.cardIcon}>
              <Ionicons name="chatbubbles" size={18} color="white" />
            </LinearGradient>
            <Text style={styles.cardTitle}>Team Communication</Text>
          </View>

          <Text style={styles.sectionDescription}>Connect with your team members in real-time</Text>

          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => navigation.navigate("Chat", { groupId: "default-group" })}
            activeOpacity={0.9}
          >
            <LinearGradient colors={["#8b5cf6", "#7c3aed"]} style={styles.btnGradient}>
              <Ionicons name="chatbubbles-outline" size={18} color="white" />
              <Text style={styles.btnText}>Open Group Chat</Text>
              <Ionicons name="arrow-forward" size={14} color="white" />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="people-outline" size={14} color="#8b5cf6" />
              </View>
              <Text style={styles.statText}>5 Active Members</Text>
            </View>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="chatbubble-outline" size={14} color="#10b981" />
              </View>
              <Text style={styles.statText}>12 New Messages</Text>
            </View>
          </View>
        </GlassCard>

        {/* Quick Actions */}
        <GlassCard>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#f59e0b", "#d97706"]} style={styles.cardIcon}>
              <Ionicons name="flash" size={18} color="white" />
            </LinearGradient>
            <Text style={styles.cardTitle}>Quick Actions</Text>
          </View>

          <View style={styles.quickActionsGrid}>
            {[
              { icon: "people-outline", label: "Manage Users", color: "#6366f1" },
              { icon: "bar-chart-outline", label: "View Reports", color: "#10b981" },
              { icon: "settings-outline", label: "System Settings", color: "#8b5cf6" },
              { icon: "shield-outline", label: "Security Logs", color: "#ef4444" },
            ].map((action, index) => (
              <TouchableOpacity key={index} style={styles.quickActionItem} activeOpacity={0.8}>
                <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}20` }]}>
                  <Ionicons name={action.icon} size={20} color={action.color} />
                </View>
                <Text style={styles.quickActionText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default function AdminScreen() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AdminHome" component={AdminHome} options={{ headerShown: false }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  header: { paddingTop: 44, paddingBottom: 24, paddingHorizontal: 20 },
  headerContent: { flexDirection: "row", alignItems: "center" },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#f8fafc" },
  headerSubtitle: { fontSize: 13, color: "#94a3b8", fontWeight: "500" },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(148,163,184,0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  content: {
    flex: 1,
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  contentContainer: { padding: 20 },
  card: {
    backgroundColor: "rgba(51,65,85,0.6)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.1)",
    marginBottom: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  cardIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#f8fafc" },
  inputContainer: { marginBottom: 16 },
  inputLabel: { fontSize: 13, color: "#94a3b8", fontWeight: "600", marginBottom: 8 },
  input: {
    backgroundColor: "rgba(30,41,59,0.8)",
    borderRadius: 10,
    padding: 12,
    color: "#f8fafc",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
    fontSize: 16,
    fontWeight: "500",
  },
  roleContainer: { marginBottom: 20 },
  roleLabel: { fontSize: 13, color: "#94a3b8", fontWeight: "600", marginBottom: 12 },
  roleRow: { flexDirection: "row", gap: 8 },
  roleChip: {
    flex: 1,
    backgroundColor: "rgba(30,41,59,0.8)",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  roleText: { fontSize: 12, color: "#94a3b8", fontWeight: "600" },
  roleTextActive: { color: "white", fontWeight: "700" },
  registerBtn: { borderRadius: 10, overflow: "hidden", marginBottom: 4 },
  chatBtn: { borderRadius: 10, overflow: "hidden", marginBottom: 16 },
  btnDisabled: { opacity: 0.6 },
  btnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  btnText: { fontSize: 14, fontWeight: "700", color: "white" },
  sectionDescription: {
    fontSize: 13,
    color: "#94a3b8",
    marginBottom: 16,
    fontWeight: "500",
  },
  statsRow: { flexDirection: "row", gap: 12 },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30,41,59,0.6)",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.1)",
  },
  statIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(139,92,246,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  statText: { fontSize: 11, color: "#cbd5e1", fontWeight: "600" },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickActionItem: {
    width: "48%",
    backgroundColor: "rgba(30,41,59,0.6)",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.1)",
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 11,
    color: "#cbd5e1",
    fontWeight: "600",
    textAlign: "center",
  },
})
