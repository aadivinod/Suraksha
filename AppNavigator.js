
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import LoginScreen from './screens/LoginScreen';
import FIRScreen from './screens/FIRScreen';
import Home from './screens/HomeScreen';
import AdminScreen from './screens/AdminScreen';  
import CriminalDetailsScreen from './screens/CriminalDetailsScreen'; 
import CriminalListScreen from './screens/CriminalListScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import ChatScreen from './screens/ChatScreen';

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
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="FIRRegistration" component={FIRScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="HomePage" component={Home} options={{ headerShown: false }}/>
        <Stack.Screen name="AdminScreen" component={AdminScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="CriminalListScreen" component={CriminalListScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="CriminalDetailsScreen" component={CriminalDetailsScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="DataAnalytics" component={AnalyticsScreen}  options={{ headerShown: false }}/>
        <Stack.Screen name="ChatScreen" component={ChatScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
