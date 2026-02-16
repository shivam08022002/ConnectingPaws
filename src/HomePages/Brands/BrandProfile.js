import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import ProfileQuickActions from '../Common/ProfileQuickActions';

const COLORS = {
  primary: '#E67E22',
  primaryLight: '#FDF2E9',
  secondary: '#3498DB',
  secondaryLight: '#EBF5FB',
  accent: '#27AE60',
  accentLight: '#E9F7EF',
  purple: '#9B59B6',
  danger: '#E74C3C',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

const BRAND_DATA = {
  name: 'PetCare Plus',
  email: 'business@petcareplus.com',
  phone: '+91 98765 12345',
  address: 'Gurugram, Haryana 122001',
  gstNo: 'GST29ABCDE1234F1Z5',
  established: '2018',
  description: 'We are a premium pet care brand dedicated to providing high-quality food, toys, and accessories for dogs. We believe in giving back by supporting shelters and NGOs.',
  stats: {
    products: 42,
    orders: 1560,
    sheltersSupported: 12,
    dogsHelped: 320,
  },
  socialLinks: {
    website: 'www.petcareplus.com',
    instagram: '@petcareplus',
    facebook: 'PetCarePlusIndia',
  },
};

function Header({onBack, title}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.editBtn}>
        <Ionicons name="create-outline" size={22} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function ProfileHeader({brandData}) {
  return (
    <View style={styles.profileHeader}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Ionicons name="storefront" size={40} color={COLORS.white} />
        </View>
        <TouchableOpacity style={styles.cameraBtn}>
          <Ionicons name="camera" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
      <Text style={styles.brandName}>{brandData.name}</Text>
      <View style={styles.verifiedBadge}>
        <Ionicons name="checkmark-circle" size={16} color={COLORS.accent} />
        <Text style={styles.verifiedText}>Verified Partner</Text>
      </View>
    </View>
  );
}

function StatsRow({brandData}) {
  const stats = [
    {label: 'Products', value: brandData.stats.products},
    {label: 'Orders', value: brandData.stats.orders},
    {label: 'Shelters', value: brandData.stats.sheltersSupported},
    {label: 'Dogs Helped', value: brandData.stats.dogsHelped},
  ];

  return (
    <View style={styles.statsRow}>
      {stats.map((stat, index) => (
        <View key={index} style={styles.statItem}>
          <Text style={styles.statValue}>{stat.value}</Text>
          <Text style={styles.statLabel}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

function InfoSection({brandData}) {
  const items = [
    {icon: 'person-outline', label: 'Representative', value: brandData.representativeName},
    {icon: 'mail-outline', label: 'Business Email', value: brandData.email},
    {icon: 'call-outline', label: 'Phone', value: brandData.phone},
    {icon: 'location-outline', label: 'Address', value: brandData.address},
    {icon: 'document-text-outline', label: 'GST No.', value: brandData.gstNo},
    {icon: 'calendar-outline', label: 'Established', value: brandData.established},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Business Information</Text>
      <View style={styles.card}>
        {items.map((item, index) => (
          <View
            key={index}
            style={[styles.infoItem, index === items.length - 1 && styles.infoItemLast]}>
            <View style={styles.infoIconWrap}>
              <Ionicons name={item.icon} size={18} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function AboutSection({brandData}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>About Us</Text>
      <View style={styles.card}>
        <Text style={styles.aboutText}>{brandData.description}</Text>
      </View>
    </View>
  );
}

function SocialSection({brandData}) {
  const socials = [
    {icon: 'globe-outline', label: 'Website', value: brandData.socialLinks.website},
    {icon: 'logo-instagram', label: 'Instagram', value: brandData.socialLinks.instagram},
    {icon: 'logo-facebook', label: 'Facebook', value: brandData.socialLinks.facebook},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Social Links</Text>
      <View style={styles.card}>
        {socials.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.socialItem, index === socials.length - 1 && styles.socialItemLast]}>
            <View style={styles.socialLeft}>
              <Ionicons name={item.icon} size={20} color={COLORS.secondary} />
              <Text style={styles.socialValue}>{item.value}</Text>
            </View>
            <Ionicons name="open-outline" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function BusinessSection() {
  const items = [
    {icon: 'card-outline', label: 'Payment Settings', hasArrow: true},
    {icon: 'receipt-outline', label: 'Billing History', hasArrow: true},
    {icon: 'analytics-outline', label: 'Sales Analytics', hasArrow: true},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Business Settings</Text>
      <View style={styles.card}>
        {items.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.settingItem, index === items.length - 1 && styles.settingItemLast]}>
            <View style={styles.settingLeft}>
              <Ionicons name={item.icon} size={20} color={COLORS.textSecondary} />
              <Text style={styles.settingLabel}>{item.label}</Text>
            </View>
            {item.hasArrow && (
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function SettingsSection({onLogout}) {
  const settings = [
    {icon: 'notifications-outline', label: 'Notifications', hasArrow: true},
    {icon: 'lock-closed-outline', label: 'Change Password', hasArrow: true},
    {icon: 'help-circle-outline', label: 'Help & Support', hasArrow: true},
    {icon: 'information-circle-outline', label: 'About App', hasArrow: true},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Account Settings</Text>
      <View style={styles.card}>
        {settings.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.settingItem, index === settings.length - 1 && styles.settingItemLast]}>
            <View style={styles.settingLeft}>
              <Ionicons name={item.icon} size={20} color={COLORS.textSecondary} />
              <Text style={styles.settingLabel}>{item.label}</Text>
            </View>
            {item.hasArrow && (
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function BrandProfile({onBack, onLogout, onOpenLostFound, onOpenSupport}) {
  const userInfo = useSelector((state) => state.user.userInfo);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userInfo) {
      // Map userInfo (from login response) to our BRAND_DATA structure
      const user = userInfo.user;
      const profileId = user?.profileId;
      
      const mappedData = {
        ...BRAND_DATA,
        name: profileId?.brandName || user?.name || userInfo.brandName || userInfo.name || BRAND_DATA.name,
        email: user?.email || userInfo.email || BRAND_DATA.email,
        representativeName: profileId?.representativeName || userInfo.representativeName || user?.name || 'N/A',
        description: profileId?.questionAnswer || BRAND_DATA.description,
        socialLinks: {
          ...BRAND_DATA.socialLinks,
          website: profileId?.website || BRAND_DATA.socialLinks.website,
        },
        established: profileId?.createdAt
          ? new Date(profileId.createdAt).getFullYear().toString()
          : BRAND_DATA.established
      };
      setProfile(mappedData);
      setIsLoading(false);
    } else {
      setProfile(BRAND_DATA);
      setIsLoading(false);
    }
  }, [userInfo]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header onBack={onBack} title="Profile" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const brandData = profile || BRAND_DATA;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Profile" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ProfileHeader brandData={brandData} />
        <StatsRow brandData={brandData} />
        <ProfileQuickActions
          primaryColor={COLORS.primary}
          backgroundColor={COLORS.primaryLight}
          onLostFound={onOpenLostFound}
          onSupport={onOpenSupport}
        />
        <InfoSection brandData={brandData} />
        <AboutSection brandData={brandData} />
        <SocialSection brandData={brandData} />
        <BusinessSection />
        <SettingsSection onLogout={onLogout} />
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  bottomSpacer: {
    height: 20,
  },

  // Header
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  editBtn: {
    padding: 8,
  },

  // Profile Header
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: COLORS.white,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Sections
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },

  // Card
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

  // Info Items
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },

  // About
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },

  // Social
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  socialItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  socialLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  socialValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },

  // Settings
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 16,
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
