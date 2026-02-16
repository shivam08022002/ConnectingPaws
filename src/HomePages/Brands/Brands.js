// Imports
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import { BASE_URL } from '../../api';
import { getMyBrandCampaigns, getMyBrandProducts, getMyBrandSponsors } from '../../apiServices';
import LostFoundScreen from '../Common/LostFoundScreen';
import SupportUsScreen from '../Common/SupportUsScreen';
import AddProduct from './AddProduct';
import BrandNotifications from './BrandNotifications';
import BrandProfile from './BrandProfile';
import Campaign from './Campaign';
import Orders from './Orders';
import Sponsor from './Sponsor';

// Theme
const COLORS = {
  primary: '#E67E22',
  primaryLight: '#FDF2E9',
  secondary: '#3498DB',
  secondaryLight: '#EBF5FB',
  accent: '#27AE60',
  accentLight: '#E9F7EF',
  purple: '#9B59B6',
  purpleLight: '#F5EEF8',
  warning: '#F39C12',
  warningLight: '#FEF9E7',
  success: '#2ECC71',
  danger: '#E74C3C',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

// Demo data
const DUMMY_STATS = [
  {id: '1', label: 'Monthly Sales', value: '₹2.4L', icon: 'trending-up', color: COLORS.primary},
  {id: '2', label: 'Orders', value: '156', icon: 'cart', color: COLORS.secondary},
  {id: '3', label: 'Active Products', value: '42', icon: 'cube', color: COLORS.accent},
  {id: '4', label: 'Sponsorships', value: '8', icon: 'heart', color: COLORS.purple},
  {id: '5', label: 'Dogs Helped', value: '320', icon: 'paw', color: COLORS.warning},
];

const DUMMY_PRODUCTS = [
  {
    id: '1',
    name: 'Dog Bed Large',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=150',
    price: '₹2,499',
    stock: 12,
    sales: 34,
    category: 'Bedding',
    rating: 4.9,
  },
  {
    id: '2',
    name: 'Grooming Kit',
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=150',
    price: '₹899',
    stock: 67,
    sales: 56,
    category: 'Grooming',
    rating: 4.2,
  },
];

const DUMMY_ORDERS = [
  {id: 'ORD-2847', product: 'Premium Dog Food', qty: 2, status: 'Processing', date: 'Today'},
  {id: 'ORD-2846', product: 'Chew Toys Pack', qty: 1, status: 'Shipped', date: 'Yesterday'},
  {id: 'ORD-2845', product: 'Dog Bed Large', qty: 1, status: 'Delivered', date: '2 days ago'},
];

const DUMMY_SPONSORSHIPS = [
  {id: '1', title: 'Vaccination Drive', progress: 60, done: 120, target: 200, icon: 'medkit'},
  {id: '2', title: 'Sterilization Camp', progress: 40, done: 20, target: 50, icon: 'medical'},
];

const DUMMY_IMPACT = [
  {id: '1', label: 'Meals Provided', value: '2,450', icon: 'restaurant', color: COLORS.primary},
  {id: '2', label: 'Shelters Supported', value: '12', icon: 'home', color: COLORS.accent},
  {id: '3', label: 'Dogs Vaccinated', value: '180', icon: 'medkit', color: COLORS.secondary},
];

const DUMMY_CAMPAIGNS = [
  {id: '1', title: 'Summer Sale - 20% Off', status: 'Active', ends: '5 days left'},
  {id: '2', title: 'Buy 1 Get 1 Free', status: 'Scheduled', ends: 'Starts in 3 days'},
];

const DUMMY_REVIEWS = [
  {id: '1', shelter: 'Happy Paws Shelter', rating: 5, text: 'Great quality food, dogs love it!'},
  {id: '2', shelter: 'Care4Paws NGO', rating: 4, text: 'Fast delivery and good products.'},
];

// Header
function Header({brandName, onNotifications, onProfile}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.brandIcon}>
          <Ionicons name="storefront" size={20} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.brandName}>{brandName}</Text>
          <Text style={styles.brandRole}>Brand Partner Dashboard</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerBtn} onPress={onNotifications}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          <View style={styles.notifBadge}>
            <Text style={styles.notifBadgeText}>5</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={onProfile}>
          <Ionicons name="person-circle-outline" size={28} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Bottom navigation
function BrandActionBar({onAction}) {
  const actions = [
    {id: 'product', label: 'Product', icon: 'add-circle'},
    {id: 'sponsor', label: 'Sponsor', icon: 'heart'},
    {id: 'orders', label: 'Orders', icon: 'receipt'},
    {id: 'campaign', label: 'Campaign', icon: 'megaphone'},
  ];

  return (
    <View style={styles.quickActionBar}>
      {actions.map(action => (
        <TouchableOpacity
          key={action.id}
          style={styles.quickAction}
          onPress={() => onAction(action.id)}>
          <View style={styles.quickActionIconPill}>
            <Ionicons name={action.icon} size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.quickActionLabelBottom}>{action.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Quick actions shortcut row
function QuickActions({onAction}) {
  const actions = [
    {id: 'product', label: 'Add Product', icon: 'add-circle', color: COLORS.primary},
    {id: 'sponsor', label: 'Sponsor', icon: 'heart', color: COLORS.purple},
    {id: 'orders', label: 'Orders', icon: 'receipt', color: COLORS.secondary},
    {id: 'campaign', label: 'Campaign', icon: 'megaphone', color: COLORS.accent},
  ];

  return (
    <View style={styles.quickActionsRow}>
      {actions.map(action => (
        <TouchableOpacity 
          key={action.id} 
          style={styles.quickActionBtn}
          onPress={() => onAction(action.id)}>
          <View style={[styles.quickActionIcon, {backgroundColor: action.color}]}>
            <Ionicons name={action.icon} size={18} color={COLORS.white} />
          </View>
          <Text style={styles.quickActionLabel}>{action.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Stat cards
function StatCard({item}) {
  return (
    <View style={[styles.statCard, {borderTopColor: item.color}]}>
      <View style={[styles.statIconWrap, {backgroundColor: item.color + '20'}]}>
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
    </View>
  );
}

// Dashboard overview
function StatsSection() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Overview</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.statsScroll}>
        {DUMMY_STATS.map(item => (
          <StatCard key={item.id} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

// Products
function ProductCard({item}) {
  const [imageError, setImageError] = useState(false);
  const lowStock = item.stock < 20;

  const imageUrl = item.image || (item.images?.[0] 
    ? (item.images[0].startsWith('http') ? item.images[0] : `${BASE_URL}/${item.images[0]}`)
    : null);

  return (
    <View style={styles.productCard}>
      <View style={styles.productImageContainer}>
        {(imageError || !imageUrl) ? (
          <View style={[styles.productImage, styles.placeholder]}>
            <Ionicons name="image-outline" size={30} color={COLORS.textMuted} />
          </View>
        ) : (
          <Image 
            source={{uri: imageUrl}} 
            style={styles.productImage}
            onError={() => setImageError(true)}
          />
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productPrice}>
          {typeof item.price === 'number' ? `₹${item.price.toFixed(2)}` : item.price}
        </Text>
        <View style={styles.productMeta}>
          {item.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#F1C40F" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          )}
          <View style={[styles.stockBadge, lowStock && styles.stockBadgeLow]}>
            <Text style={[styles.stockText, lowStock && styles.stockTextLow]}>
              {item.stock ?? 0} in stock
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.editBtn}>
        <Ionicons name="create-outline" size={18} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function ProductsSection({products, onViewAll}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Products</Text>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productsScroll}>
        {products.map((item, index) => (
          <ProductCard key={item._id || item.id || index} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

function OrderStatusBadge({status}) {
  const colors = {
    Processing: {bg: '#FEF9E7', text: '#F39C12'},
    Shipped: {bg: '#EBF5FB', text: '#3498DB'},
    Delivered: {bg: '#E9F7EF', text: '#27AE60'},
  };
  const c = colors[status] || colors.Processing;
  return (
    <View style={[styles.orderBadge, {backgroundColor: c.bg}]}>
      <Text style={[styles.orderBadgeText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function OrdersSection({onViewAll}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        {DUMMY_ORDERS.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.orderItem,
              index === DUMMY_ORDERS.length - 1 && styles.orderItemLast,
            ]}>
            <View style={styles.orderLeft}>
              <Text style={styles.orderId}>{item.id}</Text>
              <Text style={styles.orderProduct}>{item.product} × {item.qty}</Text>
              <Text style={styles.orderDate}>{item.date}</Text>
            </View>
            <OrderStatusBadge status={item.status} />
          </View>
        ))}
      </View>
    </View>
  );
}

function SponsorshipCard({item}) {
  const progress = (item.progress ?? Math.round((item.raisedAmount / item.targetAmount) * 100)) || 0;
  return (
    <View style={styles.sponsorCard}>
      <View style={styles.sponsorHeader}>
        <View style={styles.sponsorIconWrap}>
          <Ionicons name={item.icon || 'heart'} size={18} color={COLORS.purple} />
        </View>
        <Text style={styles.sponsorTitle} numberOfLines={1}>{item.title}</Text>
      </View>
      <View style={styles.sponsorProgress}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {width: `${progress}%`, backgroundColor: COLORS.purple},
            ]}
          />
        </View>
        <Text style={styles.sponsorProgressText}>{progress}%</Text>
      </View>
      <Text style={styles.sponsorMeta}>
        {item.meals ? `${item.meals}/${item.target} meals` : 
         item.targetAmount ? `₹${item.raisedAmount || 0}/₹${item.targetAmount}` :
         `${item.done}/${item.target} done`}
      </Text>
    </View>
  );
}

function SponsorshipsSection({sponsors, onNew}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Sponsor Programs</Text>
        <TouchableOpacity style={styles.addSponsorBtn} onPress={onNew}>
          <Ionicons name="add" size={16} color={COLORS.white} />
          <Text style={styles.addSponsorText}>New</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sponsorScroll}>
        {sponsors.map((item, index) => (
          <SponsorshipCard key={item._id || item.id || index} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

function ImpactSection() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Your Impact</Text>
      <View style={styles.impactGrid}>
        {DUMMY_IMPACT.map(item => (
          <View key={item.id} style={styles.impactCard}>
            <View style={[styles.impactIconWrap, {backgroundColor: item.color + '20'}]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.impactValue}>{item.value}</Text>
            <Text style={styles.impactLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function CampaignsSection({campaigns, onCreate}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Campaigns & Promotions</Text>
        <TouchableOpacity onPress={onCreate}>
          <Text style={styles.viewAllText}>Create</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        {campaigns.map((item, index) => {
          const status = item.status || 'Active';
          const ends = item.ends || (item.endDate ? `Ends ${new Date(item.endDate).toLocaleDateString()}` : 'No end date');
          
          return (
            <View
              key={item._id || item.id || index}
              style={[
                styles.campaignItem,
                index === campaigns.length - 1 && styles.campaignItemLast,
              ]}>
              <View style={styles.campaignLeft}>
                <View style={styles.campaignIconWrap}>
                  <Ionicons name="megaphone" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.campaignTitle}>{item.title}</Text>
                  <Text style={styles.campaignEnds}>{ends}</Text>
                </View>
              </View>
              <View
                style={[
                  styles.campaignStatus,
                  {backgroundColor: status.toLowerCase() === 'active' ? COLORS.accentLight : COLORS.warningLight},
                ]}>
                <Text
                  style={[
                    styles.campaignStatusText,
                    {color: status.toLowerCase() === 'active' ? COLORS.accent : COLORS.warning},
                  ]}>
                  {status}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function ReviewsSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Reviews & Feedback</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        {DUMMY_REVIEWS.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.reviewItem,
              index === DUMMY_REVIEWS.length - 1 && styles.reviewItemLast,
            ]}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewShelter}>{item.shelter}</Text>
              <View style={styles.ratingWrap}>
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < item.rating ? 'star' : 'star-outline'}
                    size={14}
                    color={COLORS.warning}
                  />
                ))}
              </View>
            </View>
            <Text style={styles.reviewText}>{item.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Dashboard container
function BrandDashboard({
  onProfile, 
  onNotifications, 
  onAction,
  products,
  sponsors,
  campaigns,
  isLoading,
  fetchData
}) {
  const userInfo = useSelector((state) => state.user.userInfo);
  const brandName = userInfo?.brandName || userInfo?.user?.profileId?.brandName || userInfo?.name || "PetCare Plus";

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header 
        brandName={brandName} 
        onNotifications={onNotifications}
        onProfile={onProfile} 
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {isLoading && (
          <View style={{padding: 10, alignItems: 'center'}}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        )}
        <StatsSection />
        <ProductsSection 
          products={products} 
          onViewAll={() => onAction('product')}
        />
        <OrdersSection onViewAll={() => onAction('orders')} />
        <SponsorshipsSection 
          sponsors={sponsors} 
          onNew={() => onAction('sponsor')}
        />
        <ImpactSection />
        <CampaignsSection 
          campaigns={campaigns} 
          onCreate={() => onAction('campaign')}
        />
        <ReviewsSection />
        <View style={styles.bottomSpacer} />
      </ScrollView>
      <BrandActionBar onAction={onAction} />
    </SafeAreaView>
  );
}

// Root container (Dashboard/Profile/Notifications/etc)
export default function BrandHome({onLogout}) {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [products, setProducts] = useState(DUMMY_PRODUCTS);
  const [sponsors, setSponsors] = useState(DUMMY_SPONSORSHIPS);
  const [campaigns, setCampaigns] = useState(DUMMY_CAMPAIGNS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodData, sponsorData, campaignData] = await Promise.all([
        getMyBrandProducts(),
        getMyBrandSponsors(),
        getMyBrandCampaigns()
      ]);

      if (prodData) {
        setProducts([...DUMMY_PRODUCTS, ...prodData]);
      }
      if (sponsorData) {
        setSponsors([...DUMMY_SPONSORSHIPS, ...sponsorData]);
      }
      if (campaignData) {
        setCampaigns([...DUMMY_CAMPAIGNS, ...campaignData]);
      }
    } catch (error) {
      console.error('Error fetching brand data:', error);
      // Alert.alert('Error', 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (actionId) => {
    setCurrentPage(actionId);
  };

  const handleNotifications = () => {
    setCurrentPage('notifications');
  };

  const goBack = () => setCurrentPage('dashboard');

  switch (currentPage) {
    case 'profile':
      return (
        <BrandProfile
          onBack={goBack}
          onLogout={onLogout}
          onOpenLostFound={() => setCurrentPage('lostFound')}
          onOpenSupport={() => setCurrentPage('supportUs')}
        />
      );
    case 'notifications':
      return <BrandNotifications onBack={goBack} />;
    case 'product':
      return <AddProduct onBack={goBack} allProducts={products} onRefresh={fetchData} />;
    case 'sponsor':
      return <Sponsor onBack={goBack} onRefresh={fetchData} />;
    case 'orders':
      return <Orders onBack={goBack} />;
    case 'campaign':
      return <Campaign onBack={goBack} onRefresh={fetchData} />;
    case 'lostFound':
      return <LostFoundScreen onBack={goBack} />;
    case 'supportUs':
      return <SupportUsScreen onBack={goBack} />;
    default:
      return (
        <BrandDashboard
          onProfile={() => setCurrentPage('profile')}
          onNotifications={handleNotifications}
          onAction={handleAction}
          products={products}
          sponsors={sponsors}
          campaigns={campaigns}
          isLoading={isLoading}
          fetchData={fetchData}
        />
      );
  }
}

// Styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  bottomSpacer: {
    height: 20,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  brandRole: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    padding: 8,
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },

  // Quick Actions
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#A45512',
    borderBottomWidth: 0,
    borderBottomColor: 'transparent',
  },
  quickActionBtn: {
    alignItems: 'center',
    gap: 6,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },

  // Bottom Navigation
  quickActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  quickAction: {
    alignItems: 'center',
    gap: 4,
  },
  quickActionIconPill: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabelBottom: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Sections
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Stats
  statsScroll: {
    paddingRight: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    width: 120,
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Products
  productsScroll: {
    paddingRight: 16,
    gap: 12,
  },
  productCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 12,
    width: 150,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  productImageContainer: {
    width: '100%',
    height: 110,
    backgroundColor: COLORS.border,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9E7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F39C12',
    marginLeft: 2,
  },
  stockBadge: {
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stockBadgeLow: {
    backgroundColor: '#FDEDEC',
  },
  stockText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.accent,
  },
  stockTextLow: {
    color: COLORS.danger,
  },
  editBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Cards
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  // Orders
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  orderItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  orderLeft: {
    flex: 1,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  orderProduct: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  orderDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  orderBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  orderBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Sponsorships
  addSponsorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addSponsorText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  sponsorScroll: {
    paddingRight: 16,
    gap: 12,
  },
  sponsorCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    width: 180,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sponsorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sponsorIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sponsorTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  sponsorProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  sponsorProgressText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.purple,
  },
  sponsorMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 8,
  },

  // Impact
  impactGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  impactCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  impactIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  impactValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
  },
  impactLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  // Campaigns
  campaignItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  campaignItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  campaignLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  campaignIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  campaignTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  campaignEnds: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  campaignStatus: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  campaignStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Reviews
  reviewItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  reviewItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  reviewShelter: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  ratingWrap: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});
