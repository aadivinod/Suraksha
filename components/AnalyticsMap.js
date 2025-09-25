"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native"
import { BarChart, LineChart, PieChart, ProgressChart } from "react-native-chart-kit"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"

const AnalyticsChart = ({ onRefresh }) => {
  const [selectedChart, setSelectedChart] = useState("bar")
  const [crimeData, setCrimeData] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [crimeTypeData, setCrimeTypeData] = useState([])
  const [statusData, setStatusData] = useState([])
  const [summaryStats, setSummaryStats] = useState({})
  const [loading, setLoading] = useState(true)
  const screenWidth = Dimensions.get("window").width

  const API_BASE = "http://192.168.1.100:5000/api/analytics"

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)

      const [areaResponse, trendsResponse, typesResponse, statusResponse, summaryResponse] = await Promise.all([
        axios.get(`${API_BASE}/crime-by-area`),
        axios.get(`${API_BASE}/crime-trends-monthly`),
        axios.get(`${API_BASE}/crime-by-type`),
        axios.get(`${API_BASE}/case-status`),
        axios.get(`${API_BASE}/summary-stats`),
      ])

      setCrimeData(areaResponse.data)
      setMonthlyData(trendsResponse.data)
      setCrimeTypeData(typesResponse.data)
      setStatusData(statusResponse.data)
      setSummaryStats(summaryResponse.data)
    } catch (error) {
      console.error("Error fetching data:", error)
      Alert.alert("Error", "Failed to fetch analytics data")

      setCrimeData([])
      setMonthlyData([])
      setCrimeTypeData([])
      setStatusData([])
      setSummaryStats({})
    } finally {
      setLoading(false)
    }
  }

  // Process API data for charts with better label formatting
  const processedData = crimeData.map((item) => ({
    area: item.area
      ? item.area
          .replace(/ West| East|, Mumbai/g, "")
          .replace(/Police Station|PS/g, "")
          .trim()
          .split(" ")
          .slice(0, 2) // Take only first 2 words
          .join(" ")
          .substring(0, 8) // Limit to 8 characters
      : "Unknown",
    crime_count: Number(item.crime_count) || 0,
  }))

  const labels = processedData.map((item) => item.area)
  const values = processedData.map((item) => item.crime_count)
  const totalCrimes = summaryStats.total_cases || 0
  const highestArea = processedData.find((item) => item.crime_count === Math.max(...values)) || { area: "N/A" }

  const getMonthlyChartData = () => {
    if (!monthlyData || monthlyData.length === 0) {
      return {
        labels: ["No Data"],
        datasets: [{ data: [0], color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`, strokeWidth: 3 }],
      }
    }

    return {
      labels: monthlyData.map((item) => item.month.substring(0, 3)),
      datasets: [
        {
          data: monthlyData.map((item) => item.crime_count),
          color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
          strokeWidth: 3,
        },
      ],
    }
  }

  const getCrimeTypePieData = () => {
    if (!crimeTypeData || crimeTypeData.length === 0) {
      return [{ name: "No Data", population: 1, color: "#64748b", legendFontColor: "#94a3b8" }]
    }

    const colors = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#f97316", "#06b6d4", "#84cc16"]

    return crimeTypeData.map((item, index) => ({
      name: item.type || "Unknown",
      population: item.count,
      color: colors[index % colors.length],
      legendFontColor: "#94a3b8",
    }))
  }

  const getStatusProgressData = () => {
    if (!statusData || statusData.length === 0) {
      return {
        labels: ["No Data"],
        data: [1],
      }
    }

    const totalCases = statusData.reduce((sum, item) => sum + item.count, 0)
    const statusMap = {
      Resolved: 0,
      Pending: 0,
      "Under Investigation": 0,
    }

    statusData.forEach((item) => {
      const status = item.status
      if (status === "Resolved" || status === "Closed") statusMap["Resolved"] += item.count
      else if (status === "Pending") statusMap["Pending"] += item.count
      else if (status === "In Review") statusMap["Under Investigation"] += item.count
    })

    const labels = []
    const data = []

    Object.entries(statusMap).forEach(([key, value]) => {
      if (value > 0) {
        labels.push(key)
        data.push(totalCases > 0 ? value / totalCases : 0)
      }
    })

    return { labels, data }
  }

  const GlassCard = ({ children, style }) => <View style={[styles.glassCard, style]}>{children}</View>

  const StatCard = ({ icon, title, value, subtitle, color }) => (
    <GlassCard style={styles.statCard}>
      <View style={styles.statContent}>
        <LinearGradient colors={[color, `${color}dd`]} style={styles.statIcon}>
          <Ionicons name={icon} size={16} color="white" />
        </LinearGradient>
        <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        <Text style={styles.statTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.statSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </GlassCard>
  )

  const ChartSelector = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chartSelector}>
      {[
        { key: "bar", icon: "bar-chart", label: "Areas", color: "#6366f1" },
        { key: "line", icon: "analytics", label: "Trends", color: "#10b981" },
        { key: "pie", icon: "pie-chart", label: "Types", color: "#8b5cf6" },
        { key: "progress", icon: "radio-button-on", label: "Status", color: "#f59e0b" },
      ].map((chart) => (
        <TouchableOpacity
          key={chart.key}
          style={[styles.chartSelectorButton, selectedChart === chart.key && styles.chartSelectorButtonActive]}
          onPress={() => setSelectedChart(chart.key)}
          activeOpacity={0.8}
        >
          {selectedChart === chart.key ? (
            <LinearGradient colors={[chart.color, `${chart.color}dd`]} style={styles.chartSelectorGradient}>
              <Ionicons name={chart.icon} size={16} color="white" />
              <Text style={styles.chartSelectorTextActive}>{chart.label}</Text>
            </LinearGradient>
          ) : (
            <>
              <Ionicons name={chart.icon} size={16} color="#94a3b8" />
              <Text style={styles.chartSelectorText}>{chart.label}</Text>
            </>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  )

  const renderChart = () => {
    if (loading) {
      return (
        <View style={styles.chartPlaceholder}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.placeholderText}>Loading chart data...</Text>
        </View>
      )
    }

    const chartConfig = {
      backgroundColor: "transparent",
      backgroundGradientFrom: "#1e293b",
      backgroundGradientTo: "#334155",
      decimalPlaces: 0,
      color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
      labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
      style: { borderRadius: 16 },
      propsForBackgroundLines: {
        strokeDasharray: "",
        stroke: "rgba(148, 163, 184, 0.2)",
        strokeWidth: 1,
      },
      propsForLabels: {
        fontSize: 9,
        fontWeight: "600",
        rotation: 45, // Rotate labels for better visibility
      },
    }

    const chartWidth = Math.min(screenWidth - 40, 350)

    switch (selectedChart) {
      case "bar":
        if (values.length === 0) {
          return (
            <View style={styles.chartPlaceholder}>
              <Ionicons name="bar-chart-outline" size={48} color="#64748b" />
              <Text style={styles.placeholderText}>No area data available</Text>
            </View>
          )
        }
        return (
          <BarChart
            data={{ labels, datasets: [{ data: values }] }}
            width={chartWidth}
            height={290} // Increased height for better label visibility
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars={true}
            fromZero={true}
            withInnerLines={true}
            verticalLabelRotation={45} // Rotate labels
            horizontalLabelRotation={0}
            showBarTops={false}
          />
        )
      case "line":
        const monthlyChartData = getMonthlyChartData()
        return (
          <LineChart
            data={monthlyChartData}
            width={chartWidth}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            bezier
            withDots={true}
            withInnerLines={true}
            withVerticalLines={true}
            withHorizontalLines={true}
          />
        )
      case "pie":
        const pieData = getCrimeTypePieData()
        return (
          <PieChart
            data={pieData}
            width={chartWidth}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
            hasLegend={true}
          />
        )
      case "progress":
        const progressData = getStatusProgressData()
        return (
          <View style={styles.progressContainer}>
            <ProgressChart
              data={progressData}
              width={chartWidth}
              height={180}
              strokeWidth={16}
              radius={32}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1, index) => {
                  const colors = ["#10b981", "#f59e0b", "#ef4444"]
                  return colors[index] || `rgba(99, 102, 241, ${opacity})`
                },
              }}
              style={styles.chart}
            />
            <View style={styles.progressLegend}>
              {progressData.labels.map((label, index) => (
                <View key={index} style={styles.progressLegendItem}>
                  <View
                    style={[styles.progressLegendDot, { backgroundColor: ["#10b981", "#f59e0b", "#ef4444"][index] }]}
                  />
                  <Text style={styles.progressLegendText}>
                    {label} ({Math.round((progressData.data[index] || 0) * 100)}%)
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )
      default:
        return null
    }
  }

  const getChartTitle = () => {
    switch (selectedChart) {
      case "bar":
        return "Crime Distribution by Area"
      case "line":
        return "Monthly Crime Trends"
      case "pie":
        return "Crime Type Distribution"
      case "progress":
        return "Case Resolution Status"
      default:
        return "Analytics"
    }
  }

  const getChartSubtitle = () => {
    switch (selectedChart) {
      case "bar":
        return `Cases across ${labels.length} areas`
      case "line":
        return "Trend analysis over time"
      case "pie":
        return "Distribution by crime category"
      case "progress":
        return "Current case status overview"
      default:
        return ""
    }
  }

  if (loading && Object.keys(summaryStats).length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.loadingIcon}>
            <ActivityIndicator size="large" color="white" />
          </LinearGradient>
          <Text style={styles.loadingText}>Loading analytics data...</Text>
          <Text style={styles.loadingSubtext}>Please wait while we fetch the latest crime statistics</Text>
        </View>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <StatCard
          icon="bar-chart"
          title="Total Cases"
          value={totalCrimes.toLocaleString()}
          subtitle="All time"
          color="#6366f1"
        />
        <StatCard
          icon="trending-up"
          title="This Month"
          value={summaryStats.this_month || 0}
          subtitle="New cases"
          color="#10b981"
        />
        <StatCard
          icon="warning"
          title="Highest Area"
          value={highestArea?.area || "N/A"}
          subtitle={`${Math.max(...values) || 0} cases`}
          color="#ef4444"
        />
      </View>

      {/* Interactive Chart */}
      <GlassCard style={styles.mainChartCard}>
        <View style={styles.chartHeader}>
          <View style={styles.chartTitleContainer}>
            <Text style={styles.chartTitle}>{getChartTitle()}</Text>
            <Text style={styles.chartSubtitle}>{getChartSubtitle()}</Text>
          </View>
        </View>

        <ChartSelector />

        <View style={styles.chartContent}>{renderChart()}</View>
      </GlassCard>

      {/* Data Source Info */}
      <GlassCard style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.infoIconContainer}>
            <Ionicons name="information-circle" size={18} color="white" />
          </LinearGradient>
          <Text style={styles.infoTitle}>Data Information</Text>
        </View>
        <View style={styles.infoContent}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} color="#94a3b8" />
            <Text style={styles.infoText}>Last updated: {new Date().toLocaleString("en-IN")}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="server-outline" size={14} color="#94a3b8" />
            <Text style={styles.infoText}>Source: Mumbai Police Database</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#94a3b8" />
            <Text style={styles.infoText}>Total areas: {labels.length} locations</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="document-text-outline" size={14} color="#94a3b8" />
            <Text style={styles.infoText}>Total records: {totalCrimes.toLocaleString()} cases</Text>
          </View>
        </View>
      </GlassCard>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1e293b",
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1e293b",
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
  loadingIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 8,
  },
  loadingSubtext: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    fontWeight: "500",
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
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    marginBottom: 0,
  },
  statContent: {
    padding: 12,
    alignItems: "center",
    minHeight: 100,
    justifyContent: "space-between",
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 2,
    lineHeight: 14,
  },
  statSubtitle: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "500",
    textAlign: "center",
  },
  mainChartCard: {
    marginBottom: 16,
  },
  chartHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  chartTitleContainer: {
    alignItems: "center",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 4,
    textAlign: "center",
  },
  chartSubtitle: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
    textAlign: "center",
  },
  chartSelector: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  chartSelectorButton: {
    borderRadius: 12,
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    minWidth: 80,
    overflow: "hidden",
  },
  chartSelectorButtonActive: {
    borderColor: "transparent",
  },
  chartSelectorGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chartSelectorText: {
    fontSize: 11,
    color: "#94a3b8",
    marginLeft: 4,
    fontWeight: "600",
  },
  chartSelectorTextActive: {
    color: "white",
    fontWeight: "700",
    fontSize: 11,
    marginLeft: 4,
  },
  chartContent: {
    alignItems: "center",
    padding:10,
    justifyContent: "center",
  },
  chart: {
    borderRadius: 12,
  },
  chartPlaceholder: {
    height: 220,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderRadius: 12,
    marginHorizontal: 10,
    borderWidth: 2,
    borderColor: "rgba(148, 163, 184, 0.2)",
    borderStyle: "dashed",
  },
  placeholderText: {
    marginTop: 12,
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "600",
  },
  progressContainer: {
    alignItems: "center",
  },
  progressLegend: {
    flexDirection: "column",
    alignItems: "flex-start",
    marginTop: 16,
    paddingHorizontal: 16,
  },
  progressLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  progressLegendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  progressLegendText: {
    fontSize: 12,
    color: "#cbd5e1",
    fontWeight: "600",
  },
  infoCard: {
    marginBottom: 16,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  infoIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f8fafc",
  },
  infoContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "500",
    marginLeft: 8,
    flex: 1,
  },
})

export default AnalyticsChart
