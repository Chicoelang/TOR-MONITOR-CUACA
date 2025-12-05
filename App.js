import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import LocationsScreen from './src/screens/LocationScreen';
import LocationDetailScreen from './src/screens/LocationDetailScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import HistoryDetailScreen from './src/screens/HistoryDetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const LocationStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();

// Stack Navigator untuk Locations
function LocationsStackScreen() {
  return (
    <LocationStack.Navigator>
      <LocationStack.Screen
        name="LocationsList"
        component={LocationsScreen}
        options={{
          title: 'Lokasi Cuaca',
          headerStyle: { backgroundColor: '#4A90E2' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />
      <LocationStack.Screen
        name="LocationDetail"
        component={LocationDetailScreen}
        options={({ route }) => ({
          title: route.params?.location || 'Detail Lokasi',
          headerStyle: { backgroundColor: '#4A90E2' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
        })}
      />
    </LocationStack.Navigator>
  );
}

// Stack Navigator untuk History
function HistoryStackScreen() {
  return (
    <HistoryStack.Navigator>
      <HistoryStack.Screen
        name="HistoryList"
        component={HistoryScreen}
        options={{
          title: 'Riwayat Cuaca',
          headerStyle: { backgroundColor: '#4A90E2' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />
      <HistoryStack.Screen
        name="HistoryDetail"
        component={HistoryDetailScreen}
        options={{
          title: 'Detail Pembacaan',
          headerStyle: { backgroundColor: '#4A90E2' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />
    </HistoryStack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;

              if (route.name === 'Home') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Locations') {
                iconName = focused ? 'location' : 'location-outline';
              } else if (route.name === 'History') {
                iconName = focused ? 'time' : 'time-outline';
              } else if (route.name === 'Alerts') {
                iconName = focused ? 'notifications' : 'notifications-outline';
              } else if (route.name === 'Profile') {
                iconName = focused ? 'person' : 'person-outline';
              }

              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#4A90E2',
            tabBarInactiveTintColor: '#95A5A6',
            headerStyle: {
              backgroundColor: '#4A90E2',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'Cuaca',
              tabBarLabel: 'Home',
            }}
          />
          <Tab.Screen
            name="Locations"
            component={LocationsStackScreen}
            options={{
              headerShown: false,
              tabBarLabel: 'Lokasi',
            }}
          />
          <Tab.Screen
            name="History"
            component={HistoryStackScreen}
            options={{
              headerShown: false,
              tabBarLabel: 'Riwayat',
            }}
          />
          <Tab.Screen
            name="Alerts"
            component={SettingsScreen}
            options={{
              title: 'Pengaturan Alert',
              tabBarLabel: 'Alert',
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              title: 'Profil & Info',
              tabBarLabel: 'Profil',
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}