import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Button,
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SearchBar from '../components/SearchBar';

const { width } = Dimensions.get('window');

// ─── Types ───────────────────────────────────────────────────────────────────
interface FoodItem {
  id: number;
  name: string;
  emoji: string;
  price: number;
  category: string;
  rating: number;
  desc: string;
  badge?: string;
  image: string;
}

interface CartItem extends FoodItem {
  qty: number;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const FOODS: FoodItem[] = [
  {
    id: 1,
    name: 'Smash Burger',
    emoji: '🍔',
    price: 12.99,
    category: 'burger',
    rating: 4.8,
    desc: 'Double smash patty, cheddar, pickles, and our secret sauce on a toasted brioche bun.',
    badge: '🔥 BESTSELLER',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
  },
  {
    id: 2,
    name: 'Margherita Pizza',
    emoji: '🍕',
    price: 14.5,
    category: 'pizza',
    rating: 4.7,
    desc: 'San Marzano tomato, fresh mozzarella, basil leaves on a hand-tossed crust.',
    badge: '⭐ POPULAR',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
  },
  {
    id: 3,
    name: 'Truffle Pasta',
    emoji: '🍝',
    price: 16.99,
    category: 'pasta',
    rating: 4.9,
    desc: 'Fresh fettuccine with black truffle shavings, parmesan, and a rich cream sauce.',
    badge: "👨‍🍳 CHEF'S PICK",
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
  },
  {
    id: 4,
    name: 'Dragon Sushi Roll',
    emoji: '🍱',
    price: 18.0,
    category: 'sushi',
    rating: 4.8,
    desc: 'Shrimp tempura, avocado, cucumber, topped with tobiko and drizzled with eel sauce.',
    image: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400',
  },
  {
    id: 5,
    name: 'Lava Cake',
    emoji: '🍰',
    price: 8.99,
    category: 'dessert',
    rating: 4.9,
    desc: 'Warm chocolate lava cake with vanilla ice cream and a fresh berry coulis.',
    badge: '🍫 SWEET HIT',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
  },
  {
    id: 6,
    name: 'BBQ Bacon Burger',
    emoji: '🥩',
    price: 15.5,
    category: 'burger',
    rating: 4.6,
    desc: 'Angus beef, crispy bacon, smoky BBQ sauce, onion rings, and melted swiss cheese.',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400',
  },
];

const CATEGORIES = [
  { key: 'all', label: 'All', emoji: '🍽️' },
  { key: 'burger', label: 'Burgers', emoji: '🍔' },
  { key: 'pizza', label: 'Pizza', emoji: '🍕' },
  { key: 'pasta', label: 'Pasta', emoji: '🍝' },
  { key: 'sushi', label: 'Sushi', emoji: '🍱' },
  { key: 'dessert', label: 'Dessert', emoji: '🍰' },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();

  // State
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [noteText, setNoteText] = useState('');

  // Filtered foods
  const filteredFoods = FOODS.filter((f) => {
    const matchCat = activeCategory === 'all' || f.category === activeCategory;
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);
  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  // ─── Cart Helpers ─────────────────────────────────────────────────────────
  const addToCart = (food: FoodItem, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === food.id);
      if (existing) {
        return prev.map((c) =>
          c.id === food.id ? { ...c, qty: c.qty + qty } : c
        );
      }
      return [...prev, { ...food, qty }];
    });
  };

  const isInCart = (id: number) => cart.some((c) => c.id === id);

  // ─── Modal ────────────────────────────────────────────────────────────────
  const openModal = (food: FoodItem) => {
    setSelectedFood(food);
    setModalQty(1);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    Alert.alert('👋 Modal Closed', 'You closed the item details modal.');
  };

  const handleAddFromModal = () => {
    if (!selectedFood) return;
    addToCart(selectedFood, modalQty);
    setModalVisible(false);
    Alert.alert(
      '✅ Added to Cart!',
      `${selectedFood.name} x${modalQty} added for $${(
        selectedFood.price * modalQty
      ).toFixed(2)}`
    );
  };

  const handleNoteSubmit = () => {
    if (!noteText.trim()) {
      Alert.alert('Empty Note', 'Please type something first!');
      return;
    }
    Alert.alert('📝 Note Saved!', `Your note: "${noteText}"`);
    setNoteText('');
  };

  // ─── Render Helpers ───────────────────────────────────────────────────────
  const renderFoodCard = ({ item }: { item: FoodItem }) => {
    const inCart = isInCart(item.id);
    return (
      <TouchableOpacity
        style={styles.foodCard}
        onPress={() => openModal(item)}
        activeOpacity={0.85}
      >
        <Image source={{ uri: item.image }} style={styles.foodImage} />
        {item.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        <View style={styles.foodInfo}>
          <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.foodRating}>⭐ {item.rating}</Text>
          <Text style={styles.foodPrice}>${item.price.toFixed(2)}</Text>
          <TouchableOpacity
            style={[styles.addBtn, inCart && styles.addBtnAdded]}
            onPress={() => {
              addToCart(item);
              Alert.alert('🛒 Added!', `${item.name} added to cart.`);
            }}
          >
            <Text style={[styles.addBtnText, inCart && styles.addBtnTextAdded]}>
              {inCart ? '✓ Added' : '+ Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Hero ── */}
          <View style={styles.hero}>
            <Text style={styles.greeting}>Good evening, Alex 👋</Text>
            <Text style={styles.heroTitle}>
              What are you{'\n'}
              <Text style={styles.heroAccent}>craving today?</Text>
            </Text>
          </View>

          {/* ── Online Image ── */}
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
            }}
            style={styles.heroBanner}
            resizeMode="cover"
          />

          {/* ── Promo Banner ── */}
          <View style={styles.promoBanner}>
            <View>
              <Text style={styles.promoTag}>🔥 LIMITED TIME</Text>
              <Text style={styles.promoTitle}>50% OFF Your First Order</Text>
              <Text style={styles.promoSub}>Use code: FEAST50 at checkout</Text>
            </View>
            <Text style={styles.promoEmoji}>🎁</Text>
          </View>

          {/* ── SearchBar (Reusable Component) ── */}
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search dishes..."
          />

          {/* ── Categories ── */}
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesRow}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.catChip,
                  activeCategory === cat.key && styles.catChipActive,
                ]}
                onPress={() => setActiveCategory(cat.key)}
              >
                <Text style={styles.catEmoji}>{cat.emoji}</Text>
                <Text
                  style={[
                    styles.catLabel,
                    activeCategory === cat.key && styles.catLabelActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* ── Food List ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {activeCategory === 'all' ? 'Popular' : CATEGORIES.find(c => c.key === activeCategory)?.label}
            </Text>
            <Text style={styles.seeAll}>{filteredFoods.length} items</Text>
          </View>

          <FlatList
            data={filteredFoods}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderFoodCard}
            numColumns={2}
            columnWrapperStyle={styles.foodRow}
            scrollEnabled={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No items found 🍽️</Text>
            }
          />

          {/* ── Note / Form Elements ── */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>📝 Leave a Note</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Any special requests or allergies?"
                placeholderTextColor="#7a7265"
                value={noteText}
                onChangeText={setNoteText}
                multiline
                numberOfLines={3}
                selectionColor="#f5a623"
              />
              <TouchableOpacity
                style={styles.noteSubmitBtn}
                onPress={handleNoteSubmit}
              >
                <Text style={styles.noteSubmitText}>Save Note</Text>
              </TouchableOpacity>
              <Button
                title="Clear Note"
                color="#7a7265"
                onPress={() => setNoteText('')}
              />
            </View>
          </KeyboardAvoidingView>

          {/* ── Cart Summary + Navigate to Orders ── */}
          {cartCount > 0 && (
            <View style={styles.cartBar}>
              <View>
                <Text style={styles.cartBarCount}>{cartCount} item{cartCount > 1 ? 's' : ''} in cart</Text>
                <Text style={styles.cartBarTotal}>${cartTotal.toFixed(2)}</Text>
              </View>
              <TouchableOpacity
                style={styles.ordersBtn}
                onPress={() => router.push('/orders')}
              >
                <Text style={styles.ordersBtnText}>View Orders →</Text>
              </TouchableOpacity>
            </View>
          )}

          {cartCount === 0 && (
            <TouchableOpacity
              style={styles.ordersNavBtn}
              onPress={() => router.push('/orders')}
            >
              <Text style={styles.ordersNavBtnText}>📋 View My Orders</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Item Detail Modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            {selectedFood && (
              <>
                <Image
                  source={{ uri: selectedFood.image }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
                <Text style={styles.modalFoodName}>{selectedFood.name}</Text>
                <Text style={styles.modalFoodDesc}>{selectedFood.desc}</Text>

                <View style={styles.modalPriceRow}>
                  <Text style={styles.modalPrice}>
                    ${(selectedFood.price * modalQty).toFixed(2)}
                  </Text>
                  <Text style={styles.modalRating}>⭐ {selectedFood.rating}</Text>
                </View>

                {/* Qty Controls */}
                <View style={styles.modalQtyRow}>
                  <TouchableOpacity
                    style={styles.modalQtyBtn}
                    onPress={() => setModalQty((q) => Math.max(1, q - 1))}
                  >
                    <Text style={styles.modalQtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.modalQtyNum}>{modalQty}</Text>
                  <TouchableOpacity
                    style={styles.modalQtyBtn}
                    onPress={() => setModalQty((q) => q + 1)}
                  >
                    <Text style={styles.modalQtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.modalAddBtn}
                  onPress={handleAddFromModal}
                >
                  <Text style={styles.modalAddBtnText}>
                    🛒 Add to Cart · ${(selectedFood.price * modalQty).toFixed(2)}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={handleCloseModal}
                >
                  <Text style={styles.modalCloseBtnText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f0d0b' },
  container: { flex: 1, backgroundColor: '#0f0d0b' },

  // Hero
  hero: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  greeting: { fontSize: 13, color: '#7a7265', marginBottom: 4 },
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#f0ebe3', lineHeight: 36 },
  heroAccent: { color: '#f5a623' },

  // Banner
  heroBanner: { width: width, height: 180, marginBottom: 16 },

  // Promo
  promoBanner: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#e8472a',
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  promoTag: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
    marginBottom: 4,
  },
  promoTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  promoSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  promoEmoji: { fontSize: 40 },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f0ebe3',
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 10,
  },
  seeAll: { fontSize: 12, color: '#7a7265' },

  // Categories
  categoriesRow: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  catChip: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#2e2a24',
    backgroundColor: '#1a1714',
    marginRight: 8,
    minWidth: 72,
  },
  catChipActive: {
    borderColor: '#f5a623',
    backgroundColor: 'rgba(245,166,35,0.1)',
  },
  catEmoji: { fontSize: 22, marginBottom: 4 },
  catLabel: { fontSize: 11, fontWeight: '500', color: '#7a7265' },
  catLabelActive: { color: '#f5a623' },

  // Food Cards
  foodRow: { justifyContent: 'space-between', marginBottom: 14 },
  foodCard: {
    backgroundColor: '#1a1714',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2e2a24',
    width: (width - 48) / 2,
  },
  foodImage: { width: '100%', height: 120 },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#e8472a',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  foodInfo: { padding: 10 },
  foodName: { fontSize: 13, fontWeight: '600', color: '#f0ebe3', marginBottom: 3 },
  foodRating: { fontSize: 11, color: '#7a7265', marginBottom: 4 },
  foodPrice: { fontSize: 16, fontWeight: '800', color: '#f5a623', marginBottom: 8 },
  addBtn: {
    backgroundColor: '#f5a623',
    borderRadius: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  addBtnAdded: { backgroundColor: '#4caf7d' },
  addBtnText: { color: '#000', fontSize: 12, fontWeight: '700' },
  addBtnTextAdded: { color: '#fff' },
  emptyText: { textAlign: 'center', color: '#7a7265', marginTop: 30, fontSize: 15 },

  // Form
  formCard: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#1a1714',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2e2a24',
    padding: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#2e2a24',
    borderRadius: 12,
    padding: 12,
    color: '#f0ebe3',
    fontSize: 14,
    backgroundColor: '#242019',
    marginBottom: 10,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  noteSubmitBtn: {
    backgroundColor: '#f5a623',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  noteSubmitText: { color: '#000', fontWeight: '700', fontSize: 14 },

  // Cart Bar
  cartBar: {
    margin: 16,
    backgroundColor: '#1e1b17',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f5a623',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBarCount: { color: '#7a7265', fontSize: 13 },
  cartBarTotal: { color: '#f5a623', fontSize: 20, fontWeight: '800' },
  ordersBtn: {
    backgroundColor: '#f5a623',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  ordersBtnText: { color: '#000', fontWeight: '700', fontSize: 13 },
  ordersNavBtn: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#1a1714',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2e2a24',
    paddingVertical: 14,
    alignItems: 'center',
  },
  ordersNavBtnText: { color: '#f0ebe3', fontWeight: '600', fontSize: 14 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#1a1714',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: '#2e2a24',
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: '#2e2a24',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 18,
    marginBottom: 16,
  },
  modalFoodName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f0ebe3',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalFoodDesc: {
    fontSize: 13,
    color: '#7a7265',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  modalPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalPrice: { fontSize: 28, fontWeight: '800', color: '#f5a623' },
  modalRating: { fontSize: 14, color: '#7a7265' },
  modalQtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 20,
  },
  modalQtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#242019',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2e2a24',
  },
  modalQtyBtnText: { color: '#f0ebe3', fontSize: 22, fontWeight: '700', lineHeight: 28 },
  modalQtyNum: { fontSize: 26, fontWeight: '800', color: '#f0ebe3', minWidth: 40, textAlign: 'center' },
  modalAddBtn: {
    backgroundColor: '#f5a623',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalAddBtnText: { color: '#000', fontSize: 15, fontWeight: '800' },
  modalCloseBtn: {
    borderWidth: 1.5,
    borderColor: '#2e2a24',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  modalCloseBtnText: { color: '#7a7265', fontSize: 14, fontWeight: '500' },
});