import { Stack } from 'expo-router';

// Root navigator. The tabs are one screen in this Stack; the category
// screen is pushed on top of them, so it opens without the tab bar.
export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1E5945' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="category/[id]" options={{ headerBackTitle: 'Home' }} />
    </Stack>
  );
}
