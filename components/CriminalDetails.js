import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ActivityIndicator, StatusBar, TouchableOpacity, Image, ScrollView } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRoute, useNavigation } from "@react-navigation/native"

// CHANGE: remove navigation prop, use hook instead
const CriminalScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()                     // <-- get navigation from context
  const criminalId = route?.params?.criminalId || null   // <-- defensive extraction

  const [criminal, setCriminal] = useState(null)
  const [firs, setFirs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!criminalId) {
      // no id passed — stop loading and show error UI
      setLoading(false)
      return
    }

    let mounted = true
    const fetchData = async () => {
      try {
        const criminalRes = await axios.get(`http://192.168.1.100:5000/api/criminals/${criminalId}`)
        const firRes = await axios.get(`http://192.168.1.100:5000/api/criminals/${criminalId}/firs`)
        if (!mounted) return
        setCriminal(criminalRes.data)
        setFirs(firRes.data)
      } catch (err) {
        console.error("Error fetching criminal details:", err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchData()
    return () => { mounted = false }
  }, [criminalId])

  const GlassCard = ({ children, style }) => <View style={[styles.glassCard, style]}>{children}</View>

  const InfoRow = ({ icon, label, value, valueStyle }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color="#6366f1" />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, valueStyle]}>{value || "Not specified"}</Text>
      </View>
    </View>
  )

  const FIRCard = ({ item }) => (
    <GlassCard style={styles.firCardContainer}>
      <View style={styles.firCardHeader}>
        <View style={styles.firIdContainer}>
          <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.firIconGradient}>
            <Ionicons name="document-text" size={16} color="white" />
          </LinearGradient>
          <Text style={styles.firId}>FIR #{item.fir_id}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.firDetails}>
        <View style={styles.firDetailRow}>
          <Ionicons name="calendar-outline" size={14} color="#94a3b8" />
          <Text style={styles.firDetailText}>{new Date(item.incident_date).toLocaleDateString("en-IN")}</Text>
        </View>

        <View style={styles.firDetailRow}>
          <Ionicons name="location-outline" size={14} color="#94a3b8" />
          <Text style={styles.firDetailText}>{item.incident_place}</Text>
        </View>

        <View style={styles.firDescription}>
          <Text style={styles.firDescriptionText}>{item.incident_description}</Text>
        </View>

        <View style={styles.crimeTypeContainer}>
          <Text style={styles.crimeType}>{item.fir_type}</Text>
        </View>
      </View>
    </GlassCard>
  )

  const LoadingScreen = () => (
    <View style={styles.loadingContainer}>
      <View style={styles.loadingCard}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading criminal details...</Text>
        <Text style={styles.loadingSubtext}>Please wait while we fetch the information</Text>
      </View>
    </View>
  )
  
  const ErrorScreen = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorCard}>
        <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.errorIconGradient}>
          <Ionicons name="alert-circle" size={32} color="white" />
        </LinearGradient>
        <Text style={styles.errorTitle}>No Details Found</Text>
        <Text style={styles.errorSubtitle}>Criminal information is not available</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  )

  if (loading) return <LoadingScreen />
  if (!criminal) return <ErrorScreen />

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
      {/* Dark Header */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Criminal Profile</Text>
            <Text style={styles.headerSubtitle}>ID: {criminalId}</Text>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <GlassCard style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.profilePhotoContainer}>
              {criminal.photo_path ? (
                <Image source={{ uri: criminal.photo_path }} style={styles.profilePhoto} />
              ) : (
                <View style={styles.defaultProfilePhoto}>
                  <Ionicons name="person" size={40} color="#94a3b8" />
                </View>
              )}
              <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.dangerBadge}>
                <Ionicons name="warning" size={14} color="white" />
              </LinearGradient>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.criminalName}>
                {criminal.name}
                {criminal.alias && <Text style={styles.alias}> ({criminal.alias})</Text>}
              </Text>

              {firs.length > 0 ? (
                <View style={styles.crimeTypesContainer}>
                  {firs.slice(0, 2).map((fir) => (
                    <View key={fir.fir_id} style={styles.crimeTypeTag}>
                      <Text style={styles.crimeTypeText}>{fir.fir_type}</Text>
                    </View>
                  ))}
                  {firs.length > 2 && <Text style={styles.moreTypes}>+{firs.length - 2} more</Text>}
                </View>
              ) : (
                <Text style={styles.noFirsText}>No FIRs found</Text>
              )}
            </View>
          </View>
        </GlassCard>

        {/* Details Card */}
        <GlassCard style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <InfoRow icon="home-outline" label="Address" value={criminal.address} />

          <InfoRow
            icon="warning-outline"
            label="Crime Type"
            value={firs.map((f) => f.fir_type).join(", ") || "Not specified"}
            valueStyle={styles.crimeValue}
          />

          <InfoRow icon="information-circle-outline" label="Known For" value={criminal.description} />
        </GlassCard>

        {/* FIRs Section */}
        <GlassCard style={styles.firsCard}>
          <View style={styles.firsHeader}>
            <Text style={styles.sectionTitle}>Registered FIRs</Text>
            <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.firCount}>
              <Text style={styles.firCountText}>{firs.length}</Text>
            </LinearGradient>
          </View>

          {firs.length > 0 ? (
            <View style={styles.firsList}>
              {firs.map((item, index) => (
                <FIRCard key={index} item={item} />
              ))}
            </View>
          ) : (
            <View style={styles.noFirsContainer}>
              <View style={styles.noFirsIcon}>
                <Ionicons name="document-outline" size={32} color="#64748b" />
              </View>
              <Text style={styles.noFirsTitle}>No FIRs Found</Text>
              <Text style={styles.noFirsSubtitle}>No registered FIRs for this criminal</Text>
            </View>
          )}
        </GlassCard>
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
    paddingTop: StatusBar.currentHeight || 44,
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
    backgroundColor: "#ef4444",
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
    position: "absolute",
    top: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 54,
    left: 30,
    zIndex: 2,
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
  moreButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  content: {
    flex: 1,
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  glassCard: {
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 20,
  },
  profileCard: {
    marginBottom: 20,
  },
  profileHeader: {
    flexDirection: "row",
    padding: 20,
    alignItems: "center",
  },
  profilePhotoContainer: {
    position: "relative",
    marginRight: 20,
  },
  profilePhoto: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "rgba(148, 163, 184, 0.3)",
  },
  defaultProfilePhoto: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    borderWidth: 2,
    borderColor: "rgba(148, 163, 184, 0.3)",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#1e293b",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  profileInfo: {
    flex: 1,
  },
  criminalName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 8,
  },
  alias: {
    fontSize: 16,
    fontWeight: "400",
    color: "#94a3b8",
    fontStyle: "italic",
  },
  crimeTypesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  crimeTypeTag: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    borderColor: "rgba(239, 68, 68, 0.4)",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  crimeTypeText: {
    color: "#fca5a5",
    fontSize: 12,
    fontWeight: "600",
  },
  moreTypes: {
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "500",
  },
  noFirsText: {
    color: "#94a3b8",
    fontSize: 14,
    fontStyle: "italic",
  },
  detailsCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  infoRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "flex-start",
  },
  infoIcon: {
    width: 40,
    alignItems: "center",
    paddingTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: "#94a3b8",
    marginBottom: 4,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 15,
    color: "#f8fafc",
    fontWeight: "500",
  },
  crimeValue: {
    color: "#fca5a5",
    fontWeight: "600",
  },
  firsCard: {
    marginBottom: 20,
  },
  firsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  firCount: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  firCountText: {
    color: "white",
    fontSize: 14,
    fontWeight: "700",
  },
  firsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  firCardContainer: {
    marginBottom: 12,
    backgroundColor: "rgba(30, 41, 59, 0.8)",
  },
  firCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  firIdContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  firIconGradient: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  firId: {
    fontSize: 15,
    fontWeight: "600",
    color: "#f8fafc",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(245, 158, 11, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.4)",
  },
  statusText: {
    fontSize: 11,
    color: "#fbbf24",
    fontWeight: "600",
  },
  firDetails: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  firDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  firDetailText: {
    fontSize: 13,
    color: "#94a3b8",
    marginLeft: 8,
    fontWeight: "500",
  },
  firDescription: {
    marginTop: 8,
    padding: 12,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#6366f1",
  },
  firDescriptionText: {
    fontSize: 13,
    color: "#cbd5e1",
    lineHeight: 18,
    fontWeight: "500",
  },
  crimeTypeContainer: {
    marginTop: 8,
    alignItems: "flex-start",
  },
  crimeType: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    color: "#fca5a5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.4)",
  },
  noFirsContainer: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  noFirsIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  noFirsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  noFirsSubtitle: {
    fontSize: 13,
    color: "#94a3b8",
    textAlign: "center",
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f172a",
    paddingHorizontal: 20,
  },
  loadingCard: {
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  loadingText: {
    fontSize: 16,
    color: "#f8fafc",
    marginTop: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  loadingSubtext: {
    fontSize: 13,
    color: "#94a3b8",
    marginTop: 8,
    textAlign: "center",
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    backgroundColor: "#0f172a",
  },
  errorCard: {
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  errorIconGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  errorSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 24,
    textAlign: "center",
    fontWeight: "500",
  },
  retryButton: {
    backgroundColor: "rgba(99, 102, 241, 0.2)",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.4)",
  },
  retryButtonText: {
    color: "#a5b4fc",
    fontSize: 15,
    fontWeight: "600",
  },
})

export default CriminalScreen
