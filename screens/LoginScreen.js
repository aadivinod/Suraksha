import {
  View,
  Text,
  StyleSheet,
  Alert,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import Login from "../components/Login"

const LoginScreen = ({ navigation }) => {
  const handleLoginSuccess = (role) => {
    if (role === "admin") {
      navigation.navigate('AdminScreen')
    } else if (role === "inspector") {
      navigation.replace('HomePage')
    } else if (role === "inspector") {
      navigation.replace('HomePage')
    } else {
      Alert.alert("Error", "Unauthorized user role.")
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Dark Background Gradient */}
          <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.backgroundGradient} />

          {/* Floating Elements */}
          <View style={[styles.floatingElement, styles.element1]} />
          <View style={[styles.floatingElement, styles.element2]} />
          <View style={[styles.floatingElement, styles.element3]} />
          <View style={[styles.floatingElement, styles.element4]} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerCard}>
              <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.headerIconGradient}>
                <Ionicons name="shield-checkmark" size={24} color="white" />
              </LinearGradient>
              <View style={styles.headerTextContainer}>
                <Text style={styles.appTitle}>Suraksha</Text>
                <Text style={styles.appSubtitle}>Crime Management System</Text>
              </View>
            </View>
          </View>

          {/* Login Component Container */}
          <View style={styles.loginContainer}>
            <Login onLoginSuccess={handleLoginSuccess} />
          </View>

          {/* Enhanced Footer */}
          <View style={styles.footer}>
            <View style={styles.footerContent}>
              <View style={styles.footerBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#6366f1" />
                <Text style={styles.footerText}>© 2024 Mumbai Police Department</Text>
              </View>
              <Text style={styles.versionText}>Version 1.0.0</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    minHeight: "100%",
  },
  backgroundGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  floatingElement: {
    position: "absolute",
    borderRadius: 50,
    opacity: 0.08,
  },
  element1: {
    width: 120,
    height: 120,
    backgroundColor: "#6366f1",
    top: -60,
    right: -60,
  },
  element2: {
    width: 80,
    height: 80,
    backgroundColor: "#10b981",
    bottom: -40,
    left: -40,
  },
  element3: {
    width: 100,
    height: 100,
    backgroundColor: "#8b5cf6",
    top: "30%",
    right: -50,
  },
  element4: {
    width: 60,
    height: 60,
    backgroundColor: "#f59e0b",
    top: "60%",
    left: -30,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  headerCard: {
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    backdropFilter: "blur(10px)",
  },
  headerIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTextContainer: {
    flex: 1,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    minHeight: 400, // Ensure minimum height for login form
  },
  footer: {
    paddingBottom: 30,
    paddingTop: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  footerContent: {
    alignItems: "center",
  },
  footerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  footerText: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "500",
    marginLeft: 6,
  },
  versionText: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "400",
    textAlign: "center",
  },
})

export default LoginScreen
