import { Stack } from 'expo-router';
import { ReportProvider } from '../context/ReportContext';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // Redirect to dashboard if already authenticated
      if (user.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(citizen)/home');
      }
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ReportProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0f172a',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#f8fafc',
          }
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ title: 'Sign In', headerShown: false }} />
        <Stack.Screen name="(auth)/register" options={{ title: 'Join Us', headerShown: false }} />

        {user?.role === 'admin' ? (
          <>
            <Stack.Screen name="(admin)/dashboard" options={{ title: 'Admin Dashboard', headerLeft: () => null }} />
            <Stack.Screen name="details/[id]" options={{ title: 'Incident Details', headerShown: true }} />
          </>
        ) : (
          <>
            <Stack.Screen name="(citizen)/home" options={{ title: 'Citizen Home', headerLeft: () => null }} />
            <Stack.Screen name="(citizen)/submit" options={{ title: 'Report Issue', headerShown: true }} />
            <Stack.Screen name="(citizen)/my-reports" options={{ title: 'My Submissions', headerShown: true }} />
            <Stack.Screen name="details/[id]" options={{
              title: 'Report Details',
              headerShown: true,
            }} />
          </>
        )}
      </Stack>
    </ReportProvider>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
