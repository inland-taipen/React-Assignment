import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { categories } from '../../data/categories';

// One screen for every category. The `id` comes from the route, e.g. /category/snacks.
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // Look up the category whose id matches the route. Undefined if there's no match.
  const category = categories.find((item) => item.id === id);

  return (
    <View style={styles.screen}>
      {/* Header title: the category name, or "Category" if it wasn't found */}
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Image source={{ uri: category.image }} style={styles.banner} />
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.idText}>Category ID: {category.id}</Text>

          <View style={styles.placeholderBox}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderText}>
              {category.name} items will be listed here soon.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
            // Go back to Home, or open Home if there is no screen to go back to.
            onPress={() => router.dismissTo('/')}
            accessibilityRole="button">
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFF8EC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  banner: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    backgroundColor: '#DCEBE3',
  },
  title: {
    marginTop: 16,
    fontSize: 26,
    fontWeight: '800',
    color: '#1F2A24',
  },
  idText: {
    marginTop: 4,
    fontSize: 14,
    color: '#6B7A72',
  },
  placeholderBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EADFC8',
  },
  placeholderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E5945',
    marginBottom: 6,
  },
  placeholderText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#45524B',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2A24',
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#45524B',
    textAlign: 'center',
    marginBottom: 20,
  },
  homeButton: {
    backgroundColor: '#1E5945',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.7,
  },
});
