// Radice dell'app: carica i font inclusi nell'app, poi mostra le sezioni.
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Manrope_700Bold, Manrope_800ExtraBold, useFonts } from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RegistrationsProvider } from '../state/RegistrationsContext';
import { SettingsProvider, useSettings } from '../state/SettingsContext';
import { ToastProvider } from '../state/ToastContext';
import { colors } from '../theme/theme';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function AppStack() {
  const { ready } = useSettings();
  const [fontsLoaded, fontError] = useFonts({
    Manrope_700Bold,
    Manrope_800ExtraBold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  // Se i font non si caricano si prosegue con quelli di sistema: l'app non deve mai bloccarsi
  const canShow = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (canShow) SplashScreen.hide();
  }, [canShow]);

  if (!canShow) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="benvenuto" options={{ animation: 'fade' }} />
        <Stack.Screen name="aiuto" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <RegistrationsProvider>
          <ToastProvider>
            <AppStack />
          </ToastProvider>
        </RegistrationsProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
