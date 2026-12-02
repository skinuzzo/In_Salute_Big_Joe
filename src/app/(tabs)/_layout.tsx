import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { AppHeader } from '../../components/AppHeader';
import { BottomNav, NAV_ITEMS } from '../../components/BottomNav';
import { useSettings } from '../../state/SettingsContext';
import { colors } from '../../theme/theme';

export default function TabsLayout() {
  const { settings } = useSettings();
  // Al primo avvio si passa dalla schermata di benvenuto
  if (!settings.onboarded) return <Redirect href="/benvenuto" />;

  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{
        header: () => <AppHeader />,
        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      {Object.entries(NAV_ITEMS).map(([name, item]) => (
        <Tabs.Screen key={name} name={name} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}
