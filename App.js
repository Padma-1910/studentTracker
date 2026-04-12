import React, { useState, useEffect } from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './src/screens/LoginScreen';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import LiquidBackground from './src/components/LiquidBackground';

export default function App() {
  const [token, setToken] = useState(undefined); // undefined = loading, null = logged out

  useEffect(() => {
    const validateToken = async () => {
      try {
        const t = await AsyncStorage.getItem('accessToken');
        if (!t) {
          setToken(null);
          return;
        }

        // Silent validation call
        await getCourses(); 
        setToken(t);
      } catch (e) {
        console.warn('Initial session validation failed:', e);
        await AsyncStorage.removeItem('accessToken');
        setToken(null);
      }
    };
    validateToken();
  }, []);

  // Still loading from storage
  if (token === undefined) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <SafeAreaProvider>
        <NavigationContainer
          theme={{
            ...DarkTheme,
            colors: {
              ...DarkTheme.colors,
              background: '#000',
            },
          }}
        >
          {token
            ? <AppNavigator onLogout={() => setToken(null)} />
            : <LoginScreen onLogin={setToken} />}
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}