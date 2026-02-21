import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#1a1714' },
          headerTintColor: '#f0ebe3',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
          contentStyle: { backgroundColor: '#0f0d0b' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'FeastNow 🍽️' }}
        />
        <Stack.Screen
          name="orders"
          options={{ title: 'My Orders 📋' }}
        />
      </Stack>
    </>
  );
}