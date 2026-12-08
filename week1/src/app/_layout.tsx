import { Stack } from 'expo-router';

// Root navigator. The tab screens live inside the (tabs) group.
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
