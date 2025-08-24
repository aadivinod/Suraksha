import { StyleSheet, SafeAreaView, TouchableOpacity } from "react-native"
import FIRForm from "../components/FIRForm"

const FIRScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
    
      <FIRForm />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
})

export default FIRScreen
