import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import PawParentNotifications from './PawParentNotifications';
import PawParentProfile from './PawParentProfile';
import AdoptionSection from './Sections/AdoptionSection';
import ReportSection from './Sections/ReportSection';
import SheltersSection from './Sections/SheltersSection';
import ShopSection from './Sections/ShopSection';
import LostFoundScreen from '../Common/LostFoundScreen';
import SupportUsScreen from '../Common/SupportUsScreen';

// Ecommerce Screens
import AddressScreen from './Ecommerce/AddressScreen';
import CartScreen from './Ecommerce/CartScreen';
import OrderSuccessScreen from './Ecommerce/OrderSuccessScreen';
import PaymentScreen from './Ecommerce/PaymentScreen';

// Currency helpers (default INR)
function formatInr(amount) {
  const numeric = Number(amount);

  if (!Number.isFinite(numeric)) {
    return '₹0.00';
  }

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch (e) {
    return `₹${numeric.toFixed(2)}`;
  }
}

// NCR (Delhi) default map region
const DEFAULT_MAP_REGION = {
  latitude: 28.6139,
  longitude: 77.209,
  latitudeDelta: 0.45,
  longitudeDelta: 0.45,
};

function generateNearbyShelters({latitude, longitude}) {
  const shelterNames = [
    'City Paws Shelter',
    'Hope & Tails Rescue',
    'Street Angels Care',
    'Green Park Animal Aid',
    'Happy Tails Foundation',
    'Neighborhood Rescue Hub',
    'Connecting Paws Partner Shelter',
  ];

  const count = 6;
  const maxOffset = 0.03;

  return Array.from({length: count}).map((_, i) => {
    const dLat = (Math.random() * 2 - 1) * maxOffset;
    const dLng = (Math.random() * 2 - 1) * maxOffset;
    const phone = `+91 9${Math.floor(1000_000_000 + Math.random() * 9000_000_000)}`;

    return {
      id: `nearby-${i + 1}`,
      name: shelterNames[i % shelterNames.length],
      latitude: latitude + dLat,
      longitude: longitude + dLng,
      phone,
      address: 'Nearby shelter (demo)',
      email: `support${i + 1}@connectingpaws.org`,
    };
  });
}

// Theme
const COLORS = {
  primary: '#2E7D32',
  primaryLight: '#E8F5E9',
  secondary: '#1976D2',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  accentLight: '#FBE9E7',
  warning: '#FFB74D',
  warningLight: '#FFF8E1',
  success: '#81C784',
  danger: '#E57373',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

// Demo data
const DUMMY_SHELTERS = [
  {
    id: '1',
    name: 'Happy Paws Shelter',
    latitude: 37.78825,
    longitude: -122.4324,
    phone: '+1 (555) 123-4567',
    address: '123 Shelter Lane, San Francisco, CA',
    email: 'contact@happypaws.org',
  },
  {
    id: '2',
    name: 'Safe Haven Animal Rescue',
    latitude: 37.78925,
    longitude: -122.4344,
    phone: '+1 (555) 987-6543',
    address: '456 Rescue Road, San Francisco, CA',
    email: 'info@safehaven.org',
  },
  {
    id: '3',
    name: 'Furry Friends Foundation',
    latitude: 37.79025,
    longitude: -122.4304,
    phone: '+1 (555) 456-7890',
    address: '789 Care Street, San Francisco, CA',
    email: 'help@furryfriends.org',
  },
];

const DUMMY_REPORTS = [
  {
    id: '1',
    status: 'Under Investigation',
    date: '2025-12-18',
    location: 'Market Street, SF',
    description: 'Brown dog, medium size',
  },
  {
    id: '2',
    status: 'Rescued',
    date: '2025-12-15',
    location: 'Mission District',
    description: 'White puppy, small size',
  },
  {
    id: '3',
    status: 'Pending',
    date: '2025-12-19',
    location: 'Golden Gate Park',
    description: 'Black dog with collar',
  },
];

const BRAND_PRODUCTS = [
  {
    id: '1',
    name: 'Premium Dog Food',
    price: 29.99,
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=150',
    seller: 'PetCare Plus',
    sellerType: 'brand',
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Chew Toy Set',
    price: 15.99,
    category: 'Toys',
    image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=150',
    seller: 'Happy Paws Co.',
    sellerType: 'brand',
    rating: 4.5,
  },
  {
    id: '3',
    name: 'Flea & Tick Medicine',
    price: 24.99,
    category: 'Meds',
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=150',
    seller: 'VetSupply',
    sellerType: 'brand',
    rating: 4.9,
  },
  {
    id: '4',
    name: 'Dog Collar & Leash',
    price: 19.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=150',
    seller: 'PetStyle',
    sellerType: 'brand',
    rating: 4.6,
  },
  {
    id: '5',
    name: 'Organic Cat Food',
    price: 32.99,
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=150',
    seller: 'NaturePet',
    sellerType: 'brand',
    rating: 4.7,
  },
  {
    id: '6',
    name: 'Interactive Ball',
    price: 12.99,
    category: 'Toys',
    image: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=150',
    seller: 'PlayPet',
    sellerType: 'brand',
    rating: 4.4,
  },
];

const COMMUNITY_PRODUCTS = [
  {
    id: 'c1',
    name: 'Used Dog Crate (Large)',
    price: 45.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150',
    seller: 'Rahul M.',
    sellerType: 'pawparent',
    condition: 'Good',
  },
  {
    id: 'c2',
    name: 'Puppy Training Pads (50 pack)',
    price: 18.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=150',
    seller: 'Priya S.',
    sellerType: 'pawparent',
    condition: 'New',
  },
  {
    id: 'c3',
    name: 'Dog Bed - Medium',
    price: 25.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=150',
    seller: 'Amit K.',
    sellerType: 'pawparent',
    condition: 'Like New',
  },
];

const DUMMY_STATS = [
  {id: '1', label: 'Nearby Shelters', value: '12', icon: 'home', color: COLORS.primary},
  {id: '2', label: 'Reports Submitted', value: '3', icon: 'document-text', color: COLORS.secondary},
  {id: '3', label: 'Dogs Helped', value: '8', icon: 'paw', color: COLORS.accent},
  {id: '4', label: 'Events Near You', value: '5', icon: 'calendar', color: COLORS.warning},
];

// Header
function Header({title, subtitle, onNotifications, onProfile, onCart, cartCount}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.headerIcon}>
          <Ionicons name="paw" size={20} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerBtn} onPress={onCart}>
          <Ionicons name="cart-outline" size={24} color={COLORS.text} />
          {!!cartCount && cartCount > 0 ? (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{Math.min(99, cartCount)}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={onNotifications}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          <View style={styles.notifBadge}>
            <Text style={styles.notifBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={onProfile}>
          <Ionicons name="person-circle-outline" size={28} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function QuickActionBar({activeTab, onTabChange}) {
  const tabs = [
    {id: 'shelter', label: 'Shelters', icon: 'map'},
    {id: 'report', label: 'Report', icon: 'add-circle'},
    {id: 'marketplace', label: 'Shop', icon: 'storefront'},
    {id: 'adoption', label: 'Adoption', icon: 'heart'},
  ];

  return (
    <View style={styles.quickActionBar}>
      {tabs.map(tab => (
        <TouchableOpacity
          key={tab.id}
          style={styles.quickAction}
          onPress={() => onTabChange(tab.id)}>
          <View
            style={[
              styles.quickActionIcon,
              {
                backgroundColor:
                  activeTab === tab.id ? COLORS.primary : COLORS.primaryLight,
              },
            ]}>
            <Ionicons
              name={tab.icon}
              size={22}
              color={activeTab === tab.id ? COLORS.white : COLORS.primary}
            />
          </View>
          <Text
            style={[
              styles.quickActionLabel,
              activeTab === tab.id && styles.quickActionLabelActive,
            ]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Stats UI
function StatCard({item}) {
  return (
    <View style={[styles.statCard, {borderLeftColor: item.color}]}>
      <View style={[styles.statIconWrap, {backgroundColor: item.color + '20'}]}>
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
    </View>
  );
}

// Dashboard overview stats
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

// Main Paw Parent dashboard shell (header + active screen + tab bar)
function PawParentDashboard({activeTab, onTabChange, onNotifications, onProfile, onCart}) {
  const { totalQuantity } = useSelector((state) => state.cart);

  const renderScreen = () => {
    switch (activeTab) {
      case 'shelter':
        return (
          <SheltersSection
            styles={styles}
            COLORS={COLORS}
            DEFAULT_MAP_REGION={DEFAULT_MAP_REGION}
            generateNearbyShelters={generateNearbyShelters}
          />
        );
      case 'report':
        return <ReportSection styles={styles} COLORS={COLORS} reports={DUMMY_REPORTS} />;
      case 'marketplace':
        return (
          <ShopSection
            styles={styles}
            COLORS={COLORS}
            formatInr={formatInr}
            brandProducts={BRAND_PRODUCTS}
            communityProducts={COMMUNITY_PRODUCTS}
            onViewChange={(view) => {
              if (view === 'cart') onCart();
            }}
          />
        );
      case 'adoption':
        return <AdoptionSection styles={styles} COLORS={COLORS} />;
      default:
        return (
          <SheltersSection
            styles={styles}
            COLORS={COLORS}
            DEFAULT_MAP_REGION={DEFAULT_MAP_REGION}
            generateNearbyShelters={generateNearbyShelters}
          />
        );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Connecting Paws"
        subtitle="PawParent Dashboard"
        onNotifications={onNotifications}
        onProfile={onProfile}
        onCart={onCart}
        cartCount={totalQuantity}
      />
      <View style={styles.mainContent}>{renderScreen()}</View>
      <QuickActionBar activeTab={activeTab} onTabChange={onTabChange} />
    </SafeAreaView>
  );
}

// Root container (Dashboard/Profile/Notifications/Ecommerce)
export default function PawParentHome({onLogout}) {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('shelter');

  const goBack = () => setCurrentPage('dashboard');

  switch (currentPage) {
    case 'profile':
      return (
        <PawParentProfile
          onBack={goBack}
          onLogout={onLogout}
          onOpenLostFound={() => setCurrentPage('lostFound')}
          onOpenSupport={() => setCurrentPage('supportUs')}
        />
      );
    case 'notifications':
      return <PawParentNotifications onBack={goBack} />;
    case 'cart':
      return (
        <CartScreen 
          onBack={goBack} 
          onCheckout={() => setCurrentPage('address')} 
        />
      );
    case 'address':
      return (
        <AddressScreen 
          onBack={() => setCurrentPage('cart')} 
          onNext={() => setCurrentPage('payment')} 
        />
      );
    case 'payment':
      return (
        <PaymentScreen 
          onBack={() => setCurrentPage('address')} 
          onSuccess={() => setCurrentPage('success')} 
        />
      );
    case 'success':
      return (
        <OrderSuccessScreen 
          onHome={() => {
            setCurrentPage('dashboard');
            setActiveTab('marketplace');
          }} 
        />
      );
    case 'lostFound':
      return <LostFoundScreen onBack={goBack} />;
    case 'supportUs':
      return <SupportUsScreen onBack={goBack} />;
    default:
      return (
        <PawParentDashboard
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onNotifications={() => setCurrentPage('notifications')}
          onProfile={() => setCurrentPage('profile')}
          onCart={() => setCurrentPage('cart')}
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
  mainContent: {
    flex: 1,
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
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSubtitle: {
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

  // Quick Action Bar
  quickActionBar: {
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
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  quickActionLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  // Stats
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  statsScroll: {
    paddingRight: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    width: 130,
    borderLeftWidth: 4,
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
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Screen Content
  screenContent: {
    flex: 1,
  },

  // Map / Shelter
  map: {
    flex: 1,
  },
  mapSearchBar: {
    position: 'absolute',
    top: 22,
    left: 16,
    right: 16,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  mapSearchInput: {
    flex: 1,
    padding: 0,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  mapSearchClearBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mapSearchVoiceBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderColor: COLORS.border,
  },
  mapSearchHint: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  markerWrap: {
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  mapPinShadow: {
    position: 'absolute',
    width: 18,
    height: 10,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.22)',
    bottom: -2,
    left: 9,
    transform: [{scaleX: 1.1}],
  },
  mapPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2F7D4A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  mapPinSelected: {
    backgroundColor: '#1976D2',
  },
  mapPinInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapPinTail: {
    position: 'absolute',
    width: 12,
    height: 12,
    backgroundColor: 'inherit',
    bottom: -4,
    left: 12,
    transform: [{rotate: '45deg'}],
  },
  mapControls: {
    position: 'absolute',
    top: 130,
    right: 16,
    gap: 10,
  },
  mapControlBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    // backgroundColor: COLORS.white,
    backgroundColor: 'rgba(255,255,255,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  shelterInfoCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  shelterName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },

  // Report Screen
  centeredContent: {
    padding: 20,
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  // Form
  formContainer: {
    flex: 1,
    padding: 20,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingTop: 8,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 16,
  },
  textInput: {
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    marginTop: 16,
  },
  uploadButtonText: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },

  // Report Status
  listContent: {
    padding: 16,
  },
  reportCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportLocation: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  reportDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  reportDate: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // Marketplace
  categoryScroll: {
    backgroundColor: COLORS.white,
    maxHeight: 56,
    marginTop: 2,
    zIndex: 2,
    elevation: 2,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  categoryPill: {
    paddingHorizontal: 18,
    height: 36,
    paddingVertical: 0,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
    lineHeight: 16,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  productGrid: {
    padding: 12,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.border,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addToCartText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },

  // Marketplace Mode Toggle
  modeToggleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 12,
    gap: 12,
  },
  modeToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modeToggleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modeToggleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modeToggleTextActive: {
    color: COLORS.white,
  },

  // Source Toggle
  sourceToggleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
    zIndex: 3,
    elevation: 3,
  },
  sourceToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sourceToggleActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  sourceToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  sourceToggleTextActive: {
    color: COLORS.primary,
  },

  // Sell Mode
  sellModeContent: {
    flex: 1,
    padding: 16,
  },
  sellHeroSection: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sellHeroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  sellHeroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  sellHeroSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  sellNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  sellNowBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  myListingsSection: {
    marginBottom: 20,
  },
  myListingsTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  emptyListings: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyListingsText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 12,
  },
  emptyListingsSubtext: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  // Sell Form
  sellCategoryScroll: {
    marginTop: 8,
  },
  sellCategoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  sellCategoryPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  sellCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sellCategoryTextActive: {
    color: COLORS.white,
  },

  // Product Card Enhancements
  conditionBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  conditionText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  sellerName: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.warning,
  },
  emptyProducts: {
    alignItems: 'center',
    padding: 40,
  },
  emptyProductsText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 12,
  },
});
