import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase, supabaseConfigError } from '../../../utils/supabase';
import ProductCard from '../../components/ProductCard';
import { Category, CATEGORY_COLUMNS, CategoryRow, toCategory } from '../../types/category';
import { Product, PRODUCT_COLUMNS, ProductRow, toProduct } from '../../types/product';

// What the screen is showing. 'ready' covers both "has products" and "valid but empty".
type ScreenStatus = 'loading' | 'error' | 'not-found' | 'ready';

// A layout-only blank cell that keeps the last card of an odd-count grid at half width.
// It never comes from (or goes to) the database.
type SpacerCell = { id: string; spacer: true };
type GridItem = Product | SpacerCell;

function isSpacer(item: GridItem): item is SpacerCell {
  return 'spacer' in item;
}

// Database ids are positive whole numbers. Anything else can't be a category.
const VALID_ID = /^[1-9]\d*$/;

// One screen for every category. The `id` comes from the route, e.g. /category/3.
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<ScreenStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

  // The id (and Retry) is what the request depends on. When it changes, the old category and
  // products are cleared first so the previous category never flashes on the new screen.
  const [loadedKey, setLoadedKey] = useState('');
  const requestKey = `${id}#${attempt}`;
  if (loadedKey !== requestKey) {
    setLoadedKey(requestKey);
    setCategory(null);
    setProducts([]);
    setErrorMessage('');
    if (!supabase) {
      setStatus('error');
      setErrorMessage(supabaseConfigError ?? '');
    } else if (!id || !VALID_ID.test(id)) {
      setStatus('not-found'); // e.g. /category/snacks: no request needed
    } else {
      setStatus('loading');
    }
  }

  useEffect(() => {
    const client = supabase;
    if (!client || !id || !VALID_ID.test(id)) return;

    // Set by the cleanup when the id changes or the screen closes, so a slow response for the
    // previous category can't overwrite the current one.
    let ignore = false;

    async function loadCategory(db: NonNullable<typeof supabase>, categoryId: string) {
      try {
        // The two queries don't depend on each other, so run them at the same time.
        const [categoryResult, productsResult] = await Promise.all([
          db.from('category').select(CATEGORY_COLUMNS).eq('id', categoryId).maybeSingle(),
          db
            .from('products')
            .select(PRODUCT_COLUMNS)
            .eq('category_id', categoryId) // filtered by the database, not in the app
            .order('id', { ascending: true }),
        ]);

        if (ignore) return;
        const error = categoryResult.error ?? productsResult.error;
        if (error) {
          setErrorMessage(error.message);
          setStatus('error');
          return;
        }
        if (!categoryResult.data) {
          setStatus('not-found'); // valid number, but no such category
          return;
        }
        setCategory(toCategory(categoryResult.data as CategoryRow));
        setProducts(((productsResult.data ?? []) as ProductRow[]).map(toProduct));
        setStatus('ready');
      } catch (err) {
        if (ignore) return;
        setErrorMessage(err instanceof Error ? err.message : 'Network request failed.');
        setStatus('error');
      }
    }

    loadCategory(client, id);
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  // ADD is only a placeholder: there is no cart in this app.
  function handleAdd(product: Product) {
    Alert.alert(product.name, `Cart is coming soon. You'll be able to add ${product.name} then.`);
  }

  // Odd number of products: add one blank cell so the last real card keeps its width.
  const gridItems: GridItem[] =
    products.length % 2 === 1 ? [...products, { id: 'layout-spacer', spacer: true }] : products;

  const title = status === 'ready' && category ? category.name : 'Category';

  return (
    // The Stack header already covers the top, so only the other edges need safe-area padding.
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title }} />

      {status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1E5945" />
          <Text style={styles.stateText}>Loading products...</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.centered}>
          <Text style={styles.notFoundTitle}>Couldn&apos;t load this category</Text>
          <Text style={styles.notFoundText}>{errorMessage}</Text>
          {supabase && (
            <Pressable
              style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
              onPress={() => setAttempt((n) => n + 1)}
              accessibilityRole="button">
              <Text style={styles.homeButtonText}>Try again</Text>
            </Pressable>
          )}
        </View>
      )}

      {status === 'ready' && category && (
        <FlatList
          data={gridItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) =>
            isSpacer(item) ? (
              <View style={styles.spacerCell} />
            ) : (
              <ProductCard product={item} onAdd={handleAdd} />
            )
          }
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          // Shown above the products: photo, name and how many real products there are.
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Image source={{ uri: category.image }} style={styles.banner} />
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.countText}>
                {products.length} {products.length === 1 ? 'product' : 'products'}
              </Text>
            </View>
          }
          // Shown instead of products when this real category has none.
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No products yet</Text>
              <Text style={styles.emptyText}>
                {category.name} items are being stocked. Check back soon.
              </Text>
            </View>
          }
        />
      )}

      {status === 'not-found' && (
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Text style={styles.notFoundIconText}>?</Text>
          </View>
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
    </SafeAreaView>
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
    height: 140,
    borderRadius: 16,
    backgroundColor: '#DCEBE3',
  },
  title: {
    marginTop: 16,
    fontSize: 26,
    fontWeight: '800',
    color: '#1F2A24',
  },
  countText: {
    marginTop: 4,
    fontSize: 15,
    color: '#6B7A72',
  },
  listHeader: {
    marginBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  // Same width as ProductCard (48%), but empty and invisible: layout only.
  spacerCell: {
    width: '48%',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateText: {
    marginTop: 12,
    fontSize: 15,
    color: '#45524B',
  },
  emptyBox: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EADFC8',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E5945',
    marginBottom: 6,
  },
  emptyText: {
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
  notFoundIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F2B705',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  notFoundIconText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E5945',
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
