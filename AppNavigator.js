
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import LoginScreen from './screens/LoginScreen';
import FIRScreen from './screens/FIRScreen';
import Home from './screens/HomeScreen';
import AdminScreen from './screens/AdminScreen';
import CriminalScreen from './screens/CriminalDetailsScreen';
import CriminalListScreen from './screens/CriminalListScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe; // cleanup on unmount
  }, []);

  if (loading) return null;
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="FIRRegistration" component={FIRScreen} />
        <Stack.Screen name="HomePage" component={Home}/>
        <Stack.Screen name="AdminScreen" component={AdminScreen}/>
        <Stack.Screen name="CriminalListScreen" component={CriminalListScreen} />
        <Stack.Screen name="CriminalDetailsScreen" component={CriminalScreen} />
        <Stack.Screen name="DataAnalytics" component={AnalyticsScreen}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
