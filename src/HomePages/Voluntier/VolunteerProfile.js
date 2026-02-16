import {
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
  primary: '#2E7D32',
  primaryLight: '#E8F5E9',
  secondary: '#1976D2',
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

const VOLUNTEER_DATA = {
  name: 'Simran Sharma',
  email: 'simran.sharma@email.com',
  phone: '+91 98765 43210',
  address: ' Noida Sector 22, Uttar Pradesh, India 201301',
  joinedDate: 'March 2024',
  description:
    'Passionate animal lover dedicated to helping stray dogs find loving homes. I volunteer on weekends and help with feeding, walking, and adoption events.',
  stats: {
    hoursVolunteered: 156,
    tasksCompleted: 48,
    animalsHelped: 32,
    eventsAttended: 12,
  },
  skills: ['Dog Walking', 'Feeding', 'Basic Grooming', 'Event Coordination'],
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

function ProfileHeader({user}) {
  return (
    <View style={styles.profileHeader}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color={COLORS.white} />
        </View>
        <TouchableOpacity style={styles.cameraBtn}>
          <Ionicons name="camera" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
      <Text style={styles.userName}>{user?.name || VOLUNTEER_DATA.name}</Text>
      <View style={styles.verifiedBadge}>
        <Ionicons name="heart" size={16} color={COLORS.primary} />
        <Text style={styles.verifiedText}>{user?.roleModel || 'Active Volunteer'}</Text>
      </View>
    </View>
  );
}

function StatsRow({stats}) {
  const displayStats = [
    {label: 'Hours', value: stats?.hoursVolunteered || 0},
    {label: 'Tasks', value: stats?.tasksCompleted || 0},
    {label: 'Animals', value: stats?.animalsHelped || 0},
    {label: 'Events', value: stats?.eventsAttended || 0},
  ];

  return (
    <View style={styles.statsRow}>
      {displayStats.map((stat, index) => (
        <View key={index} style={styles.statItem}>
          <Text style={styles.statValue}>{stat.value}</Text>
          <Text style={styles.statLabel}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

function InfoSection({user}) {
  const profile = user?.profileId;
  const items = [
    {icon: 'mail-outline', label: 'Email', value: user?.email || VOLUNTEER_DATA.email},
    {icon: 'call-outline', label: 'Phone', value: profile?.phone || VOLUNTEER_DATA.phone},
    {icon: 'location-outline', label: 'Address', value: profile?.address || VOLUNTEER_DATA.address},
    {icon: 'document-text-outline', label: 'Aadhar', value: profile?.aadhar || 'Not provided'},
    {icon: 'calendar-outline', label: 'Joined', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : VOLUNTEER_DATA.joinedDate},
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Personal Information</Text>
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

function AboutSection() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>About Me</Text>
      <View style={styles.card}>
        <Text style={styles.aboutText}>{VOLUNTEER_DATA.description}</Text>
      </View>
    </View>
  );
}

function SkillsSection() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Skills & Expertise</Text>
      <View style={styles.card}>
        <View style={styles.skillsWrap}>
          {VOLUNTEER_DATA.skills.map((skill, index) => (
            <View key={index} style={styles.skillBadge}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function SettingsSection({onLogout}) {
  const settings = [
    {icon: 'notifications-outline', label: 'Notifications', hasArrow: true},
    {icon: 'time-outline', label: 'Availability', hasArrow: true},
    {icon: 'lock-closed-outline', label: 'Change Password', hasArrow: true},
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

export default function VolunteerProfile({onBack, onLogout, onOpenLostFound, onOpenSupport}) {
  const { userInfo } = useSelector((state) => state.user);
  const user = userInfo?.user;
  const profile = user?.profileId;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Profile" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ProfileHeader user={user} />
        <StatsRow stats={VOLUNTEER_DATA.stats} />
        <ProfileQuickActions
          primaryColor={COLORS.primary}
          backgroundColor={COLORS.primaryLight}
          onLostFound={onOpenLostFound}
          onSupport={onOpenSupport}
        />
        <InfoSection user={user} />
        <AboutSection />
        <SkillsSection />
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
  userName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 8,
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

  // About
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },

  // Skills
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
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
