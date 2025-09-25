import React from "react";
import { View, StyleSheet } from "react-native";
import CriminalDetails from "../components/CriminalDetails";

const CriminalDetailsScreen = ({ route }) => {
  const { criminalId } = route.params; // criminalId passed via navigation

  return (
    <View style={styles.container}>
      <CriminalDetails criminalId={criminalId} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
});

export default CriminalDetailsScreen;
