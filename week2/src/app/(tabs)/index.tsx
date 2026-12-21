import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '../../components/CategoryCard';
import { categories, Category } from '../../data/categories';

export default function HomeScreen() {
  const router = useRouter();

  // What the student has typed in the search box.
  const [searchQuery, setSearchQuery] = useState('');

  // Search text without spaces at the start or end.
  const trimmedQuery = searchQuery.trim();

  // Open the category screen for the tapped card, e.g. /category/snacks.
  function handleCategoryPress(category: Category) {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header: logo badge next to app name and tagline */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>CS</Text>
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.appName}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
        </View>

        {/* Campus location row */}
        <View style={styles.locationRow}>
          <Text style={styles.locationLabel}>Pickup at</Text>
          <Text style={styles.locationText} numberOfLines={1}>
            Student Centre, North Campus
          </Text>
        </View>

        {/* Controlled search box: the text always comes from searchQuery */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search pens, snacks, bottles, lamps..."
            placeholderTextColor="#6B7A72"
            returnKeyType="search"
            accessibilityLabel="Search campus essentials"
          />
          {/* Clear button only shows when something is typed */}
          {searchQuery.length > 0 && (
            <Pressable
              style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          )}
        </View>

        {/* Preview of the search (no filtering yet) */}
        {trimmedQuery.length > 0 && (
          <Text style={styles.searchPreview} numberOfLines={1}>
            Searching for: {trimmedQuery}
          </Text>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionText}>
          Find everything you need between lectures: stationery for notes, snacks for late
          study sessions, gear for labs, bottles for long days and essentials for your hostel
          room.
        </Text>

        {/* Category grid built from the categories array */}
        <View style={styles.grid}>
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
          ))}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Store hours</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Monday to Friday</Text>
            <Text style={styles.infoValue}>8 AM – 10 PM</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Weekends</Text>
            <Text style={styles.infoValue}>10 AM – 8 PM</Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Exam week tip</Text>
          <Text style={styles.sectionText}>
            Stock up on pens, highlighters and snacks a day early. The store gets busy before
            morning exams.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF8EC',
  },
  header: {
    backgroundColor: '#1E5945',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F2B705',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E5945',
  },
  titleBlock: {
    flex: 1,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 15,
    color: '#DCEBE3',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E5945',
    backgroundColor: '#F2B705',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
    marginRight: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2A24',
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E5945',
  },
  pressed: {
    opacity: 0.6,
  },
  searchPreview: {
    marginTop: 10,
    fontSize: 15,
    color: '#F2B705',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2A24',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#45524B',
  },
  infoBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EADFC8',
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E5945',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 15,
    color: '#45524B',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2A24',
  },
});
