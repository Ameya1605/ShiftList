import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/core/theme';
import { useAuthStore } from '@/features/auth/presentation/store/useAuthStore';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  const user = useAuthStore((state) => state.user);
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved);
  const startAuthListener = useAuthStore((state) => state.startAuthListener);

  useEffect(() => {
    const unsubscribe = startAuthListener();
    return unsubscribe;
  }, [startAuthListener]);

  const fontsReady = fontsLoaded || Boolean(fontError);
  const isReady = fontsReady && isAuthResolved;
  const topSegment = segments[0];
  const inAuthGroup = topSegment === '(auth)';
  const inAppGroup = topSegment === '(app)';
  const isRouteAligned = (Boolean(user) && inAppGroup) || (!user && inAuthGroup);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
      return;
    }
    if (user && !inAppGroup) {
      router.replace('/(app)');
    }
  }, [isReady, user, inAuthGroup, inAppGroup, router]);

  useEffect(() => {
    if (isReady && isRouteAligned) {
      void SplashScreen.hideAsync();
    }
  }, [isReady, isRouteAligned]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(app)" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
