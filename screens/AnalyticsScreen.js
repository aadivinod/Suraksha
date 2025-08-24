import { View, Text, ScrollView, StyleSheet, StatusBar, TouchableOpacity } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import AnalyticsChart from "../components/AnalyticsMap"

const AnalyticsScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      {/* Dark Header with Gradient */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Crime Analytics</Text>
            <Text style={styles.headerSubtitle}>Data Insights Dashboard</Text>
          </View>
          <TouchableOpacity style={styles.menuButton}>
            <Ionicons name="ellipsis-vertical" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
        <View style={[styles.floatingElement, styles.element3]} />
      </LinearGradient>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Analytics Chart Component */}
        <AnalyticsChart />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  header: {
    paddingTop: StatusBar.currentHeight || 74,
    paddingBottom: 32,
    paddingHorizontal: 20,
    position: "relative",
    overflow: "hidden",
  },
  floatingElement: {
    position: "absolute",
    borderRadius: 50,
    opacity: 0.1,
  },
  element1: {
    width: 80,
    height: 80,
    backgroundColor: "#10b981",
    top: -40,
    right: -20,
  },
  element2: {
    width: 60,
    height: 60,
    backgroundColor: "#6366f1",
    bottom: -30,
    left: -20,
  },
  element3: {
    width: 100,
    height: 100,
    backgroundColor: "#8b5cf6",
    top: "40%",
    right: -50,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  headerTextContainer: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f8fafc",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#94a3b8",
    marginTop: 2,
    fontWeight: "500",
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  scrollContent: {
    paddingTop: 16,
  },
})

export default AnalyticsScreen
