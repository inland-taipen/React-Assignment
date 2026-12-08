import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Product } from '../data/products';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

// One product tile: photo, name, pack size, price and an ADD button.
export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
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
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#DCEBE3',
  },
  details: {
    padding: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2A24',
    minHeight: 40, // room for 2 lines so every card lines up
  },
  quantity: {
    marginTop: 2,
    fontSize: 13,
    color: '#6B7A72',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E5945',
  },
  addButton: {
    backgroundColor: '#F2B705',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E5945',
  },
  pressed: {
    opacity: 0.7,
  },
});
