"use client"

import { useEffect, useState, useCallback } from "react"
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"

const CriminalListScreen = ({ navigation }) => {
  const [criminals, setCriminals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchCriminals = async () => {
    try {
      setError(null)
      if (!refreshing) setLoading(true)
      const res = await axios.get("http://192.168.1.105:5000/api/criminals")
      setCriminals(res.data)
    } catch (err) {
      setError("Failed to load criminal records.")
      console.error(err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchCriminals()
  }, [])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    fetchCriminals()
  }, [])

  const GlassCard = ({ children, style }) => <View style={[styles.glassCard, style]}>{children}</View>

  const CriminalPhoto = ({ uri }) =>
    uri ? (
      <Image source={{ uri }} style={styles.photo} />
    ) : (
      <View style={styles.defaultPhoto}>
        <Ionicons name="person" size={32} color="#94a3b8" />
      </View>
    )

  const CriminalCard = ({ item }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() => item.criminal_id && navigation.navigate("CriminalDetailsScreen", { criminalId: item.criminal_id })}
      activeOpacity={0.9}
    >
      <GlassCard>
        <View style={styles.cardContent}>
          {/* Photo */}
          <View style={styles.photoSection}>
            <View style={styles.photoContainer}>
              <CriminalPhoto uri={item.photo_url} />
            </View>
            <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.statusBadge}>
              <View style={styles.statusDot} />
            </LinearGradient>
          </View>

          {/* Details */}
          <View style={styles.detailsSection}>
            <View style={styles.headerRow}>
              <Text style={styles.criminalName}>{item.name}</Text>
              <View style={styles.arrowContainer}>
                <Ionicons name="chevron-forward" size={18} color="#6366f1" />
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.criminalId}>ID: {item.criminal_id}</Text>
            </View>

            {/* Dynamic Crimes */}
            {item.crimes?.length > 0 && (
              <View style={styles.crimesContainer}>
                {item.crimes.slice(0, 2).map((crime, idx) => (
                  <View style={styles.crimeTag} key={idx}>
                    <Text style={styles.crimeText}>{crime}</Text>
                  </View>
                ))}
                {item.crimes.length > 2 && <Text style={styles.moreText}>+{item.crimes.length - 2} more</Text>}
              </View>
            )}

            <View style={styles.metaInfo}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={12} color="#64748b" />
                <Text style={styles.metaText}>Last Updated: Today</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={12} color="#64748b" />
                <Text style={styles.metaText}>Mumbai</Text>
              </View>
            </View>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  )

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Loading Criminal Records...</Text>
          <Text style={styles.loadingSubtext}>Please wait while we fetch the database</Text>
        </View>
      </View>
    )

  if (error)
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.errorCard}>
          <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.errorIcon}>
            <Ionicons name="alert-circle" size={24} color="white" />
          </LinearGradient>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchCriminals} style={styles.retryButton}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

      {/* Dark Header */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Criminal Records</Text>
            <Text style={styles.headerSubtitle}>{criminals.length} records found</Text>
          </View>
          <TouchableOpacity style={styles.searchButton}>
            <Ionicons name="search" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
      </LinearGradient>

      <FlatList
        data={criminals}
        keyExtractor={(item) => item.criminal_id.toString()}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => <CriminalCard item={item} />}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons name="document-text-outline" size={48} color="#64748b" />
            </View>
            <Text style={styles.emptyTitle}>No Records Found</Text>
            <Text style={styles.emptySubtitle}>Criminal database is currently empty</Text>
          </View>
        )}
        style={styles.listStyle}
      />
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
    backgroundColor: "#8b5cf6",
    top: -40,
    right: -20,
  },
  element2: {
    width: 60,
    height: 60,
    backgroundColor: "#10b981",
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
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  listStyle: {
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  cardContainer: {
    marginBottom: 16,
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
  },
  cardContent: {
    flexDirection: "row",
    padding: 16,
    alignItems: "flex-start",
  },
  photoSection: {
    position: "relative",
    marginRight: 16,
  },
  photoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    overflow: "hidden",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderWidth: 2,
    borderColor: "rgba(148, 163, 184, 0.3)",
  },
  photo: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  defaultPhoto: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
  },
  statusBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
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
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "white",
  },
  detailsSection: {
    flex: 1,
    paddingTop: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  criminalName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#f8fafc",
    flex: 1,
  },
  arrowContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(99, 102, 241, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  criminalId: {
    fontSize: 13,
    color: "#94a3b8",
    marginLeft: 6,
    fontWeight: "500",
  },
  crimesContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 12,
  },
  crimeTag: {
    backgroundColor: "rgba(245, 158, 11, 0.2)",
    borderColor: "rgba(245, 158, 11, 0.4)",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 4,
  },
  crimeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#fbbf24",
  },
  moreText: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "500",
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 11,
    color: "#64748b",
    marginLeft: 4,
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
  errorCard: {
    backgroundColor: "rgba(51, 65, 85, 0.8)",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  errorText: {
    fontSize: 15,
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
  },
  retryButton: {
    backgroundColor: "rgba(99, 102, 241, 0.2)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.4)",
  },
  retryText: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    fontWeight: "500",
  },
})

export default CriminalListScreen
