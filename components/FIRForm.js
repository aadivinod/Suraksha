"use client"

import { useState } from "react"
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  Text,
  Alert,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useNavigation } from "@react-navigation/native";


const firCategories = {
  Violence: [
    { key: "accused_name", label: "Accused Name", icon: "person-outline" },
    { key: "accused_contact", label: "Accused Contact", icon: "call-outline" },
    { key: "weapon_used", label: "Weapon Used", icon: "construct-outline" },
    { key: "relationship", label: "Relationship with Victim", icon: "people-outline" },
  ],
  MissingPerson: [
    { key: "person_name", label: "Missing Person Name", icon: "person-outline" },
    { key: "age", label: "Age", icon: "calendar-outline" },
    { key: "last_seen", label: "Last Seen Location", icon: "location-outline" },
    { key: "clothing", label: "Clothing Description", icon: "shirt-outline" },
  ],
  Cybercrime: [
    { key: "platform", label: "Platform/Website/App", icon: "globe-outline" },
    { key: "suspect_email", label: "Suspect Email/ID", icon: "mail-outline" },
    { key: "ip_address", label: "IP Address", icon: "laptop-outline" },
    { key: "loss_amount", label: "Financial Loss (if any)", icon: "cash-outline" },
  ],

  Theft: [
    { key: "stolen_item", label: "Stolen Item", icon: "cube-outline" },
    { key: "location", label: "Location of Theft", icon: "location-outline" },
    { key: "time_of_theft", label: "Time of Theft", icon: "time-outline" },
    { key: "suspect_description", label: "Suspect Description", icon: "person-outline" },
  ],

  Fraud: [
    { key: "fraud_type", label: "Fraud Type (Loan, Identity, etc.)", icon: "alert-circle-outline" },
    { key: "amount_involved", label: "Amount Involved", icon: "cash-outline" },
    { key: "method", label: "Method Used (Call, Email, Document)", icon: "document-text-outline" },
    { key: "suspect_details", label: "Suspect Details", icon: "person-outline" },
  ],
}

const InputField = ({
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  multiline = false,
  icon,
  fieldKey,
  focusedField,
  setFocusedField,
}) => (
  <View style={styles.inputContainer}>
    <View style={[styles.inputWrapper, focusedField === fieldKey && styles.inputWrapperFocused]}>
      <LinearGradient
        colors={focusedField === fieldKey ? ["#6366f1", "#4f46e5"] : ["transparent", "transparent"]}
        style={styles.inputIconContainer}
      >
        <Ionicons name={icon} size={18} color={focusedField === fieldKey ? "white" : "#94a3b8"} />
      </LinearGradient>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, multiline && styles.multilineInput]}
        keyboardType={keyboardType}
        multiline={multiline}
        onFocus={() => setFocusedField(fieldKey)}
        onBlur={() => setFocusedField(null)}
        placeholderTextColor="#64748b"
      />
    </View>
  </View>
)

const FIRForm = () => {
  const [firData, setFirData] = useState({
    complainant_name: "",
    complainant_contact: "",
    email_id: "",
    incident_place: "",
    incident_description: "",
    category: "Violence",
  })
  const navigation = useNavigation();
  const [additionalData, setAdditionalData] = useState({})
  const [focusedField, setFocusedField] = useState(null)

  const handleChange = (key, value) => {
    setFirData({ ...firData, [key]: value })
  }

  // Fixed: Separate function for handling additional data changes
  const handleAdditionalDataChange = (key, value) => {
    setAdditionalData({ ...additionalData, [key]: value })
  }

  const categories = ["Violence", "MissingPerson", "Cybercrime", "Theft", "Fraud"]

  // Fixed: Separate function for category cycling
  const handleCategoryChange = () => {
    const currentIndex = categories.indexOf(firData.category)
    const nextIndex = (currentIndex + 1) % categories.length
    handleChange("category", categories[nextIndex])
    // Clear additional data when category changes
    setAdditionalData({})
  }

  const handleSubmit = async () => {
    const requiredFields = ["complainant_name", "complainant_contact", "incident_place", "incident_description"]
    const emptyFields = requiredFields.filter((field) => !firData[field].trim())

    if (emptyFields.length > 0) {
      Alert.alert("Validation Error", "Please fill in all required fields")
      return
    }

    try {
      const typeMapping = {
        Violence: 1,
        MissingPerson: 2,
        Cybercrime: 3,
        Theft: 4,
        Fraud: 5,
      }

      const payload = {
        type_id: typeMapping[firData.category],
        complainant_name: firData.complainant_name,
        contact: firData.complainant_contact,
        email_id: firData.email_id,
        incident_date: new Date().toISOString().slice(0, 10),
        incident_time: new Date().toISOString().slice(11, 19),
        incident_place: firData.incident_place,
        incident_description: firData.incident_description,
        additional_data: additionalData,
      }
      const API_BASE= "http://192.168.1.105:5000"
      const res = await axios.post(`${API_BASE}/api/fir`, payload)
      Alert.alert("Success", res.data.message)

      setFirData({
        complainant_name: "",
        complainant_contact: "",
        email_id: "",
        incident_place: "",
        incident_description: "",
        category: "Violence",
      })
      setAdditionalData({})
    } catch (err) {
      console.error(err)
      Alert.alert("Error", "Failed to register FIR")
    }
  }

  const dynamicFields = firCategories[firData.category] || []

  return (
    
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      {/* Dark Header with Gradient */}
      <LinearGradient colors={["#0f172a", "#1e293b", "#334155"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
      style={styles.backButton}
      onPress={() => navigation.goBack()}
    >
      <Ionicons name="arrow-back" size={22} color="white" />
    </TouchableOpacity>
          <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={28} color="white" />
          </LinearGradient>
          <Text style={styles.headerTitle}>FIR Registration</Text>
          <Text style={styles.headerSubtitle}>Mumbai Police Department</Text>
        </View>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
        <View style={[styles.floatingElement, styles.element3]} />
      </LinearGradient>
      
      <ScrollView
       style={styles.formContainer}
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        {/* Complainant Information */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#6366f1", "#4f46e5"]} style={styles.cardIcon}>
              <Ionicons name="person" size={16} color="white" />
            </LinearGradient>
            <Text style={styles.sectionTitle}>Complainant Information</Text>
          </View>

          <InputField
            placeholder="Complainant Name *"
            value={firData.complainant_name}
            onChangeText={(text) => handleChange("complainant_name", text)}
            icon="person-outline"
            fieldKey="complainant_name"
            focusedField={focusedField}
            setFocusedField={setFocusedField}
          />
          <InputField
            placeholder="Contact Number *"
            value={firData.complainant_contact}
            onChangeText={(text) => handleChange("complainant_contact", text)}
            keyboardType="phone-pad"
            icon="call-outline"
            fieldKey="complainant_contact"
            focusedField={focusedField}
            setFocusedField={setFocusedField}
          />
          <InputField
            placeholder="Email ID"
            value={firData.email_id}
            onChangeText={(text) => handleChange("email_id", text)}
            keyboardType="email-address"
            icon="mail-outline"
            fieldKey="email_id"
            focusedField={focusedField}
            setFocusedField={setFocusedField}
          />
        </View>

        {/* Incident Details */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.cardIcon}>
              <Ionicons name="warning" size={16} color="white" />
            </LinearGradient>
            <Text style={styles.sectionTitle}>Incident Details</Text>
          </View>

          <InputField
            placeholder="Incident Location *"
            value={firData.incident_place}
            onChangeText={(text) => handleChange("incident_place", text)}
            icon="location-outline"
            fieldKey="incident_place"
            focusedField={focusedField}
            setFocusedField={setFocusedField}
          />
          <InputField
            placeholder="Incident Description *"
            value={firData.incident_description}
            onChangeText={(text) => handleChange("incident_description", text)}
            multiline={true}
            icon="document-outline"
            fieldKey="incident_description"
            focusedField={focusedField}
            setFocusedField={setFocusedField}
          />

          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>Crime Category</Text>
            <TouchableOpacity
              style={styles.categorySelector}
              onPress={handleCategoryChange}
            >
              <LinearGradient colors={["#8b5cf6", "#7c3aed"]} style={styles.categoryIcon}>
                <Ionicons name="list" size={16} color="white" />
              </LinearGradient>
              <Text style={styles.categoryText}>{firData.category.replace("_", " ")}</Text>
              <Ionicons name="chevron-down" size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          {dynamicFields.map((field) => (
            <InputField
              key={field.key}
              placeholder={`${field.label}`}
              value={additionalData[field.key] || ""}
              onChangeText={(text) => handleAdditionalDataChange(field.key, text)}
              icon={field.icon}
              fieldKey={field.key}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />
          ))}
        </View>

        {/* Station Information */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <LinearGradient colors={["#10b981", "#059669"]} style={styles.cardIcon}>
              <Ionicons name="business" size={16} color="white" />
            </LinearGradient>
            <Text style={styles.sectionTitle}>Station Information</Text>
          </View>

          <View style={styles.readOnlyField}>
            <LinearGradient colors={["#64748b", "#475569"]} style={styles.readOnlyIcon}>
              <Ionicons name="business-outline" size={16} color="white" />
            </LinearGradient>
            <Text style={styles.readOnlyText}>Mumbai Central Station</Text>
          </View>
          <View style={styles.readOnlyField}>
            <LinearGradient colors={["#64748b", "#475569"]} style={styles.readOnlyIcon}>
              <Ionicons name="person-circle-outline" size={16} color="white" />
            </LinearGradient>
            <Text style={styles.readOnlyText}>Inspector Patil</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <LinearGradient colors={["#10b981", "#059669"]} style={styles.submitButtonGradient}>
            <Ionicons name="checkmark-circle-outline" size={24} color="white" />
            <Text style={styles.submitButtonText}>Submit FIR</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerCard}>
            <Ionicons name="shield-checkmark" size={16} color="#6366f1" />
            <Text style={styles.footerText}>
              All information provided will be kept confidential and used only for official purposes.
            </Text>
          </View>
        </View>
      </ScrollView>
      
    </KeyboardAvoidingView>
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
    backgroundColor: "#6366f1",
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
  element3: {
    width: 100,
    height: 100,
    backgroundColor: "#ef4444",
    top: "40%",
    right: -50,
  },
  headerContent: {
    alignItems: "center",
    marginTop: -20,
    position: "relative",
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    fontWeight: "500",
  },
  formContainer: {
    flex: 1,
    backgroundColor: "#1e293b",
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "rgba(51, 65, 85, 0.6)",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f8fafc",
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  inputWrapperFocused: {
    borderColor: "#6366f1",
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  inputIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#f8fafc",
    paddingVertical: 12,
    fontWeight: "500",
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: 8,
  },
  categorySelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  categoryIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  categoryText: {
    flex: 1,
    fontSize: 16,
    color: "#f8fafc",
    fontWeight: "500",
  },
  readOnlyField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
  },
  readOnlyIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(148, 163, 184, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginEnd:300,
    marginTop:-10
  },
  readOnlyText: {
    fontSize: 16,
    color: "#cbd5e1",
    fontWeight: "500",
  },
  submitButton: {
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  footerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(51, 65, 85, 0.4)",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
  },
  footerText: {
    fontSize: 12,
    color: "#94a3b8",
    lineHeight: 18,
    fontWeight: "500",
    marginLeft: 12,
    flex: 1,
  },
})

export default FIRForm