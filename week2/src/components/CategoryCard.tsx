import { Image, Pressable, StyleSheet, Text } from 'react-native';

import { Category } from '../data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

// One tappable card in the Home category grid.
export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${category.name}`}>
      <Image
        source={{ uri: category.image }}
        style={styles.image}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.name} numberOfLines={1}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EADFC8',
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.7,
  },
  image: {
    width: '100%',
    height: 110,
    backgroundColor: '#DCEBE3',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2A24',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
