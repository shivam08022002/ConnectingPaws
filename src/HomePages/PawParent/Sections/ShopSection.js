import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Platform, RefreshControl, ScrollView, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch } from 'react-redux';
import { BASE_URL } from '../../../api';
import { getMyBrandProducts } from '../../../apiServices';
import { addToCart } from '../../../redux/slices/cartSlice';

export default function ShopSection({
  styles,
  COLORS,
  formatInr,
  brandProducts,
  communityProducts,
  onViewChange,
}) {
  const dispatch = useDispatch();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [apiProducts, setApiProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  const categories = ['All', 'Food', 'Toys', 'Meds', 'Accessories'];

  // Keep hardcoded data but merge with API data
  const currentProducts = useMemo(() => {
    // Combine API products with fallback hardcoded products
    // Note: brandProducts and communityProducts are passed from parent as hardcoded data
    return [...(apiProducts || []), ...(brandProducts || []), ...(communityProducts || [])];
  }, [apiProducts, brandProducts, communityProducts]);

  const filteredProducts = useMemo(() => {
    return selectedCategory === 'All'
      ? currentProducts
      : currentProducts.filter(p => p.category === selectedCategory);
  }, [currentProducts, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await getMyBrandProducts();
      console.log('Shop products API response:', response);
      
      let productsData = [];
      if (Array.isArray(response)) {
        productsData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        productsData = response.data;
      } else if (response?.products && Array.isArray(response.products)) {
        productsData = response.products;
      }

      // Map API data to match the UI structure
      const mapped = productsData.map((p, index) => {
        // Handle image URL construction
        let imageUrl = null;
        if (p.images && p.images.length > 0) {
          const firstImage = p.images[0];
          if (firstImage.startsWith('http')) {
            imageUrl = firstImage;
          } else {
            // Remove leading slash if present to avoid double slashes
            const cleanPath = firstImage.startsWith('/') ? firstImage.substring(1) : firstImage;
            imageUrl = `${BASE_URL}/${cleanPath}`;
          }
        } else if (p.image) {
          imageUrl = p.image;
        }

        return {
          ...p,
          id: p._id || p.id || `api-prod-${index}`,
          image: imageUrl,
          seller: p.brandName || p.seller || 'Brand',
          rating: p.rating || 4.5,
          price: p.price || 0,
          sellerType: p.sellerType || 'brand',
        };
      });
      console.log('Mapped API products:', mapped);
      setApiProducts(mapped);
    } catch (e) {
      console.log('Error fetching shop products:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    dispatch(addToCart(item));
    if (Platform.OS === 'android') {
      ToastAndroid.show(`${item.name} added to cart!`, ToastAndroid.SHORT);
    } else {
      Alert.alert('Added to cart', `${item.name} added to cart.`);
    }
  };

  const handleBuyNow = (item) => {
    dispatch(addToCart(item));
    onViewChange?.('cart');
  };

  return (
    <View style={styles.screenContent}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}>
        {isLoading && apiProducts.length === 0 && (
          <View style={{ padding: 20 }}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        )}
        {categories.map(category => (
          <TouchableOpacity
            key={category}
            style={[styles.categoryPill, selectedCategory === category && styles.categoryPillActive]}
            onPress={() => setSelectedCategory(category)}>
            <Text style={[styles.categoryText, selectedCategory === category && styles.categoryTextActive]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredProducts}
        keyExtractor={item => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.productGrid}
        columnWrapperStyle={styles.productRow}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchProducts} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyProducts}>
            <Ionicons name="search" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyProductsText}>No products found</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isImageFailed = imageErrors[item.id];
          
          return (
            <TouchableOpacity
              style={styles.productCard}
              onPress={() =>
                Alert.alert(
                  item.name,
                  `Price: ${formatInr(item.price)}\nSeller: ${item.seller}${item.condition ? `\nCondition: ${item.condition}` : ''}${item.rating ? `\nRating: ${item.rating} ⭐` : ''}`,
                )
              }>
              <View style={[styles.imageContainer, { width: '100%', height: 140, backgroundColor: '#F5F5F5', overflow: 'hidden' }]}>
                {isImageFailed ? (
                  <View style={[styles.productImage, styles.skeletonImage, { width: '100%', height: 140, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' }]}>
                    <Ionicons name="image-outline" size={32} color={COLORS.textMuted} />
                  </View>
                ) : (
                  <Image 
                    source={typeof item.image === 'number' ? item.image : { uri: item.image }} 
                    style={[styles.productImage, { width: '100%', height: 140 }]}
                    onError={() => setImageErrors(prev => ({ ...prev, [item.id]: true }))}
                  />
                )}
              </View>
              {item.sellerType === 'pawparent' && item.condition ? (
              <View style={styles.conditionBadge}>
                <Text style={styles.conditionText}>{item.condition}</Text>
              </View>
            ) : null}
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={styles.sellerRow}>
                <Ionicons
                  name={item.sellerType === 'brand' ? 'business' : 'person'}
                  size={12}
                  color={COLORS.textMuted}
                />
                <Text style={styles.sellerName} numberOfLines={1}>
                  {item.seller}
                </Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.productPrice}>{formatInr(item.price)}</Text>
                {item.rating ? (
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={10} color={COLORS.warning} />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                  </View>
                ) : null}
              </View>
              <View style={{flexDirection:'row', gap:8, alignItems:'center', marginTop: 12}}>
                <TouchableOpacity 
                  style={[styles.addToCartBtn, {backgroundColor: COLORS.accent, flex: 1, height: 38, borderBottomWidth: 3, borderBottomColor: '#E67E5D'}]} 
                  onPress={() => handleBuyNow(item)}
                >
                  <Text style={[styles.addToCartText, {color: COLORS.white, fontSize: 13, fontWeight: '800'}]}>BUY NOW</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleAddToCart(item)}
                  style={{
                    width: 40,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: COLORS.primaryLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1.5,
                    borderColor: COLORS.primary,
                  }}>
                  <Ionicons name="cart-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        );
      }}
      />
    </View>
  );
}
