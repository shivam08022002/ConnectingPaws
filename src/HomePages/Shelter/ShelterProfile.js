import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import { getPets } from '../../apiServices';
import ProfileQuickActions from '../Common/ProfileQuickActions';

const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  danger: '#E57373',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const SHELTER_DATA = {
  name: 'Happy Paws Shelter',
  email: 'contact@happypaws.org',
  phone: '+91 98765 43210',
  address: 'Sector 15, Noida, UP 201301',
  registrationNo: 'NGO-2019-12345',
  established: '2019',
  description: 'We are dedicated to rescuing, rehabilitating, and rehoming stray dogs in the NCR region. Our mission is to create a world where every dog has a loving home.',
  stats: {
    totalRescues: 150,
    adoptions: 85,
    capacity: 50,
  },
  socialLinks: {
    website: 'www.happypaws.org',
    instagram: '@happypawsshelter',
    facebook: 'HappyPawsShelterIndia',
  },
};

function Header({onBack, title, isEditing, onSave, onCancel, onEdit}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={isEditing ? onCancel : onBack}>
        <Ionicons name={isEditing ? "close" : "arrow-back"} size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.editBtn} onPress={isEditing ? onSave : onEdit}>
        <Ionicons name={isEditing ? "checkmark" : "create-outline"} size={22} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function ProfileHeader({isEditing, shelterData, setShelterData}) {
  return (
    <View style={styles.profileHeader}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Ionicons name="home" size={40} color={COLORS.white} />
        </View>
        {isEditing && (
          <TouchableOpacity style={styles.cameraBtn}>
            <Ionicons name="camera" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
      {isEditing ? (
        <TextInput
          style={[styles.shelterName, styles.shelterNameInput]}
          value={shelterData.name}
          onChangeText={(text) => setShelterData({...shelterData, name: text})}
          placeholder="Shelter Name"
        />
      ) : (
        <Text style={styles.shelterName}>{shelterData.name}</Text>
      )}
      <View style={styles.verifiedBadge}>
        <Ionicons 
          name={shelterData.isVerified ? "checkmark-circle" : "time-outline"} 
          size={16} 
          color={shelterData.isVerified ? COLORS.primary : COLORS.accent} 
        />
        <Text style={[styles.verifiedText, !shelterData.isVerified && {color: COLORS.accent}]}>
          {shelterData.isVerified ? "Verified NGO" : "Pending Verification"}
        </Text>
      </View>
    </View>
  );
}

function StatsRow({stats}) {
  const items = [
    {label: 'Rescues', value: stats.rescues},
    {label: 'Adoptions', value: stats.adoptions},
    {label: 'Pets', value: stats.pets},
  ];

  return (
    <View style={styles.statsRow}>
      {items.map((stat, index) => (
        <View key={index} style={styles.statItem}>
          <Text style={styles.statValue}>{stat.value}</Text>
          <Text style={styles.statLabel}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

function InfoSection({isEditing, shelterData, setShelterData}) {
  const items = [
    {icon: 'person-outline', label: 'Representative', value: shelterData.representativeName, key: 'representativeName'},
    {icon: 'mail-outline', label: 'Email', value: shelterData.email, key: 'email'},
    {icon: 'call-outline', label: 'Phone', value: shelterData.phone, key: 'phone'},
    {icon: 'location-outline', label: 'Address', value: shelterData.address, key: 'address'},
    {icon: 'people-outline', label: 'Capacity', value: shelterData.capacity?.toString(), key: 'capacity'},
    {icon: 'document-text-outline', label: 'Registration No.', value: shelterData.registrationNo, key: 'registrationNo'},
    {icon: 'calendar-outline', label: 'Established', value: shelterData.established, key: 'established'},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Shelter Information</Text>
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
              {isEditing ? (
                <TextInput
                  style={styles.infoInput}
                  value={item.value}
                  onChangeText={(text) => setShelterData({...shelterData, [item.key]: text})}
                  placeholder={`Enter ${item.label}`}
                />
              ) : (
                <Text style={styles.infoValue}>{item.value}</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function AboutSection({isEditing, shelterData, setShelterData}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>About Us</Text>
      <View style={styles.card}>
        {isEditing ? (
          <TextInput
            style={styles.aboutInput}
            value={shelterData.description}
            onChangeText={(text) => setShelterData({...shelterData, description: text})}
            placeholder="Tell us about your shelter..."
            multiline
            numberOfLines={4}
          />
        ) : (
          <Text style={styles.aboutText}>{shelterData.description}</Text>
        )}
      </View>
    </View>
  );
}

function SocialSection({isEditing, shelterData, setShelterData}) {
  const socials = [
    {icon: 'globe-outline', label: 'Website', value: shelterData.socialLinks.website, key: 'website'},
    {icon: 'logo-instagram', label: 'Instagram', value: shelterData.socialLinks.instagram, key: 'instagram'},
    {icon: 'logo-facebook', label: 'Facebook', value: shelterData.socialLinks.facebook, key: 'facebook'},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Social Links</Text>
      <View style={styles.card}>
        {socials.map((item, index) => (
          <View
            key={index}
            style={[styles.socialItem, index === socials.length - 1 && styles.socialItemLast]}>
            <View style={styles.socialLeft}>
              <Ionicons name={item.icon} size={20} color={COLORS.secondary} />
              {isEditing ? (
                <TextInput
                  style={styles.socialInput}
                  value={item.value}
                  onChangeText={(text) => setShelterData({
                    ...shelterData, 
                    socialLinks: {...shelterData.socialLinks, [item.key]: text}
                  })}
                  placeholder={`Enter ${item.label}`}
                />
              ) : (
                <Text style={styles.socialValue}>{item.value}</Text>
              )}
            </View>
            {!isEditing && (
              <Ionicons name="open-outline" size={18} color={COLORS.textMuted} />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function SettingsSection({onLogout}) {
  const settings = [
    {icon: 'notifications-outline', label: 'Notifications', hasArrow: true},
    {icon: 'lock-closed-outline', label: 'Change Password', hasArrow: true},
    {icon: 'shield-checkmark-outline', label: 'Privacy Settings', hasArrow: true},
    {icon: 'help-circle-outline', label: 'Help & Support', hasArrow: true},
    {icon: 'information-circle-outline', label: 'About App', hasArrow: true},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Settings</Text>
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

export default function ShelterProfile({onBack, onLogout, onOpenLostFound, onOpenSupport}) {
  const { userInfo } = useSelector((state) => state.user);
  const user = userInfo?.user;
  const profile = user?.profileId;

  const [stats, setStats] = useState({
    rescues: 0,
    adoptions: 0,
    pets: 0,
  });

  const initialShelterData = useMemo(() => ({
    name: profile?.shelterName || SHELTER_DATA.name,
    email: user?.email || SHELTER_DATA.email,
    phone: profile?.phone || SHELTER_DATA.phone,
    address: profile?.shelterLocation || SHELTER_DATA.address,
    representativeName: profile?.representativeName || '',
    capacity: profile?.shelterCapacity || SHELTER_DATA.stats.totalRescues,
    registrationNo: SHELTER_DATA.registrationNo,
    established: SHELTER_DATA.established,
    description: profile?.description || SHELTER_DATA.description,
    isVerified: profile?.isVerified || false,
    socialLinks: SHELTER_DATA.socialLinks,
    stats: SHELTER_DATA.stats,
  }), [user, profile]);

  const [isEditing, setIsEditing] = useState(false);
  const [shelterData, setShelterData] = useState(initialShelterData);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const pets = await getPets();
      setStats({
        rescues: 0,
        adoptions: 0,
        pets: pets.length || 0,
      });
    } catch (error) {
      console.error('Error fetching profile stats:', error);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    // Validate required fields
    if (!shelterData.name || !shelterData.email || !shelterData.phone) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Save logic would go here (API call)
    Alert.alert('Success', 'Profile updated successfully');
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Reset to original data
    setShelterData(initialShelterData);
    setIsEditing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header 
        onBack={onBack} 
        title="Profile" 
        isEditing={isEditing}
        onSave={handleSave}
        onCancel={handleCancel}
        onEdit={handleEdit}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ProfileHeader 
          isEditing={isEditing}
          shelterData={shelterData}
          setShelterData={setShelterData}
        />
        <StatsRow stats={{
          rescues: stats.rescues,
          adoptions: stats.adoptions,
          pets: stats.pets
        }} />
        <ProfileQuickActions
          primaryColor={COLORS.primary}
          backgroundColor={COLORS.primaryLight}
          onLostFound={onOpenLostFound}
          onSupport={onOpenSupport}
        />
        <InfoSection
          isEditing={isEditing}
          shelterData={shelterData}
          setShelterData={setShelterData}
        />
        <AboutSection 
          isEditing={isEditing}
          shelterData={shelterData}
          setShelterData={setShelterData}
        />
        <SocialSection 
          isEditing={isEditing}
          shelterData={shelterData}
          setShelterData={setShelterData}
        />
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
  shelterName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 8,
  },
  shelterNameInput: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
    paddingBottom: 4,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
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
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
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
  infoInput: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 2,
  },

  // About
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  aboutInput: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.text,
    textAlignVertical: 'top',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: 80,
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
  socialInput: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 2,
    flex: 1,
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
