// Imports
import React, { useEffect, useState } from 'react';
import {
  FlatList,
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
import { getPets, fetchAllMedicalRecords } from '../../apiServices';
import LostFoundScreen from '../Common/LostFoundScreen';
import SupportUsScreen from '../Common/SupportUsScreen';
import AddPet from './AddPet';
import AddRescue from './AddRescue';
import Medical from './Medical';
import Pets from './Pets';
import ShelterNotifications from './ShelterNotifications';
import ShelterProfile from './ShelterProfile';
import TaskManager from './TaskManager';

// Theme
const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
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
const DUMMY_STATS = [
  {id: '1', label: 'Pets in Care', value: '24', icon: 'paw', color: COLORS.primary},
  {id: '2', label: 'Active Rescues', value: '8', icon: 'alert-circle', color: COLORS.accent},
  {id: '3', label: 'Medical Alerts', value: '12', icon: 'medkit', color: COLORS.danger},
  {id: '4', label: 'Total Rescues', value: '150', icon: 'shield-checkmark', color: COLORS.success},
  {id: '5', label: 'Active Volunteers', value: '18', icon: 'people', color: COLORS.secondary},
  {id: '6', label: 'Weekly Support', value: '₹45K', icon: 'cash', color: COLORS.warning},
];

const DUMMY_RESCUES = [
  {
    id: '1',
    name: 'Bruno',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100',
    location: 'Sector 15, Noida',
    severity: 'Critical',
    status: 'In Progress',
  },
  {
    id: '2',
    name: 'Max',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=100',
    location: 'MG Road, Delhi',
    severity: 'Moderate',
    status: 'Assigned',
  },
  {
    id: '3',
    name: 'Unknown',
    image: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=100',
    location: 'Connaught Place',
    severity: 'Minor',
    status: 'Pending',
  },
];

const DUMMY_MEDICAL = [
  {id: '1', label: 'Vaccinations Due', count: 5, icon: 'fitness', color: COLORS.secondary},
  {id: '2', label: 'Sterilization Pending', count: 3, icon: 'cut', color: COLORS.accent},
  {id: '3', label: 'Follow-ups Today', count: 7, icon: 'calendar', color: COLORS.primary},
];

const DUMMY_VOLUNTEERS = [
  {id: '1', name: 'Priya Sharma', task: 'Morning Feeding', time: '8:00 AM'},
  {id: '2', name: 'Rahul Verma', task: 'Medical Rounds', time: '10:00 AM'},
  {id: '3', name: 'Anita Singh', task: 'Rescue Support', time: '2:00 PM'},
];

const DUMMY_DONATIONS = [
  {id: '1', donor: 'Anonymous', amount: '₹5,000', date: 'Today'},
  {id: '2', donor: 'Pet Lovers Club', amount: '₹12,000', date: 'Yesterday'},
];

const DUMMY_INVENTORY_ALERTS = [
  {id: '1', item: 'Dog Food (Adult)', stock: '2 bags', urgent: true},
  {id: '2', item: 'Rabies Vaccine', stock: '5 doses', urgent: true},
  {id: '3', item: 'Bandages', stock: '1 box', urgent: false},
];

// Header
function Header({shelterName, onNotifications, onProfile}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.shelterIcon}>
          <Ionicons name="home" size={20} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.shelterName}>{shelterName}</Text>
          <Text style={styles.shelterRole}>Shelter Dashboard</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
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

// Stat cards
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

// Dashboard overview
function StatsSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Overview</Text>
      </View>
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

function PetsSection({pets, onViewAll}) {
  const displayPets = pets.slice(0, 3);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pets in Shelter</Text>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.petsGrid}>
        {displayPets.length > 0 ? (
          displayPets.map(pet => (
            <TouchableOpacity key={pet._id} style={styles.miniPetCard} onPress={onViewAll}>
              <View style={styles.miniPetImageWrap}>
                <Ionicons name="paw" size={24} color={COLORS.primary} />
                {pet.photo && (
                  <Image 
                    source={{ uri: `http://localhost:8000/${pet.photo}` }} 
                    style={[styles.miniPetImage, StyleSheet.absoluteFill]} 
                  />
                )}
              </View>
              <Text style={styles.miniPetName} numberOfLines={1}>{pet.name}</Text>
              <Text style={styles.miniPetBreed} numberOfLines={1}>{pet.breed || 'Dog'}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyPets}>
            <Text style={styles.emptyPetsText}>No pets added yet</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function SeverityBadge({severity}) {
  const colors = {
    Critical: {bg: '#FFEBEE', text: '#C62828'},
    Moderate: {bg: '#FFF3E0', text: '#EF6C00'},
    Minor: {bg: '#E8F5E9', text: '#2E7D32'},
  };
  const c = colors[severity] || colors.Minor;
  return (
    <View style={[styles.badge, {backgroundColor: c.bg}]}>
      <Text style={[styles.badgeText, {color: c.text}]}>{severity}</Text>
    </View>
  );
}

function StatusBadge({status}) {
  const colors = {
    'In Progress': {bg: '#E3F2FD', text: '#1565C0'},
    Assigned: {bg: '#F3E5F5', text: '#7B1FA2'},
    Pending: {bg: '#FFF8E1', text: '#F57F17'},
  };
  const c = colors[status] || colors.Pending;
  return (
    <View style={[styles.badge, {backgroundColor: c.bg}]}>
      <Text style={[styles.badgeText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function RescueCard({item}) {
  return (
    <View style={styles.rescueCard}>
      <Image source={{uri: item.image}} style={styles.rescueImage} />
      <View style={styles.rescueInfo}>
        <Text style={styles.rescueName}>{item.name}</Text>
        <View style={styles.rescueLocation}>
          <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.rescueLocationText}>{item.location}</Text>
        </View>
        <View style={styles.rescueBadges}>
          <SeverityBadge severity={item.severity} />
          <StatusBadge status={item.status} />
        </View>
      </View>
      <View style={styles.rescueActions}>
        <TouchableOpacity style={styles.rescueBtn}>
          <Ionicons name="person-add-outline" size={16} color={COLORS.primary} />
          <Text style={styles.rescueBtnText}>Assign</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.rescueBtn, styles.rescueBtnSecondary]}>
          <Ionicons name="navigate-outline" size={16} color={COLORS.secondary} />
          <Text style={[styles.rescueBtnText, {color: COLORS.secondary}]}>Track</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ActiveRescuesSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Active Rescue Requests</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={DUMMY_RESCUES}
        keyExtractor={item => item.id}
        renderItem={({item}) => <RescueCard item={item} />}
        scrollEnabled={false}
      />
    </View>
  );
}

function MedicalCard({item}) {
  return (
    <View style={[styles.medicalCard, {borderTopColor: item.color}]}>
      <View style={[styles.medicalIconWrap, {backgroundColor: item.color + '20'}]}>
        <Ionicons name={item.icon} size={18} color={item.color} />
      </View>
      <Text style={styles.medicalCount}>{item.count}</Text>
      <Text style={styles.medicalLabel}>{item.label}</Text>
    </View>
  );
}

function MedicalTrackerSection({ records, onViewDetails }) {
  const getStats = () => {
    const vaccinations = records.filter(r => r.type === 'Vaccination' && r.status === 'Due').length;
    const treatments = records.filter(r => r.type === 'Treatment' && r.status === 'Due').length;
    const sterilization = records.filter(r => r.type === 'Sterilization' && r.status === 'Due').length;

    return [
      { id: '1', label: 'Vaccinations Due', count: vaccinations, icon: 'fitness', color: COLORS.secondary },
      { id: '2', label: 'Treatments Pending', count: treatments, icon: 'medkit', color: COLORS.danger },
      { id: '3', label: 'Sterilization Due', count: sterilization, icon: 'cut', color: COLORS.accent },
    ];
  };

  const stats = getStats();

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Medical Tracker</Text>
        <TouchableOpacity onPress={onViewDetails}>
          <Text style={styles.viewAllText}>Details</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.medicalGrid}>
        {stats.map(item => (
          <MedicalCard key={item.id} item={item} />
        ))}
      </View>
    </View>
  );
}

const DUMMY_ADOPTIONS = [];

function AdoptionSection() {
  return null;
}

function DonationsSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Donations & Inventory</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.donationsGrid}>
        <View style={[styles.card, styles.donationsCard]}>
          <Text style={styles.cardSubtitle}>Recent Donations</Text>
          {DUMMY_DONATIONS.map(item => (
            <View key={item.id} style={styles.donationItem}>
              <View>
                <Text style={styles.donorName}>{item.donor}</Text>
                <Text style={styles.donationDate}>{item.date}</Text>
              </View>
              <Text style={styles.donationAmount}>{item.amount}</Text>
            </View>
          ))}
        </View>
        <View style={[styles.card, styles.inventoryCard]}>
          <Text style={styles.cardSubtitle}>Low Stock Alerts</Text>
          {DUMMY_INVENTORY_ALERTS.map(item => (
            <View key={item.id} style={styles.inventoryItem}>
              <View style={styles.inventoryLeft}>
                {item.urgent && (
                  <Ionicons name="warning" size={14} color={COLORS.danger} />
                )}
                <Text style={styles.inventoryName}>{item.item}</Text>
              </View>
              <Text style={[styles.inventoryStock, item.urgent && styles.inventoryUrgent]}>
                {item.stock}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function ImpactSection() {
  const impactData = [
    {
      id: '1',
      value: '32',
      label: 'Rescues This Month',
      progress: 80,
      color: COLORS.primary,
      icon: 'paw',
    },
    {
      id: '2',
      value: '18',
      label: 'Cases Resolved',
      progress: 60,
      color: COLORS.success,
      icon: 'checkmark-circle',
    },
    {
      id: '3',
      value: '45',
      label: 'Treatments Done',
      progress: 90,
      color: COLORS.secondary,
      icon: 'medkit',
    },
  ];

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Impact Summary</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View Report</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.impactCard}>
        {impactData.map((item, index) => (
          <View key={item.id} style={[styles.impactItem, index < impactData.length - 1 && styles.impactItemBorder]}>
            <View style={styles.impactHeader}>
              <View style={[styles.impactIconWrap, {backgroundColor: item.color + '20'}]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <View style={styles.impactValueContainer}>
                <Text style={styles.impactValue}>{item.value}</Text>
                <Text style={styles.impactLabel}>{item.label}</Text>
              </View>
            </View>
            <View style={styles.progressContainer}>
              <View style={styles.progressBackground}>
                <View style={[styles.progressFill, {width: item.progress + '%', backgroundColor: item.color}]} />
              </View>
              <Text style={styles.progressPercent}>{item.progress}%</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
function QuickActionBar({onAction}) {
  const actions = [
    {id: 'rescue', label: 'Add Rescue', icon: 'add-circle'},
    {id: 'pet', label: 'Add Pet', icon: 'paw'},
    {id: 'medical', label: 'Medical', icon: 'medkit'},
  ];

  return (
    // Bottom navigation
    <View style={styles.quickActionBar}>
      {actions.map(action => (
        <TouchableOpacity 
          key={action.id} 
          style={styles.quickAction}
          onPress={() => onAction(action.id)}>
          <View style={styles.quickActionIcon}>
            <Ionicons name={action.icon} size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.quickActionLabel}>{action.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Dashboard container
function ShelterDashboard({onLogout, onProfile, onNotifications, onAction, shelterName, pets, medicalRecords, onViewPets}) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header 
        shelterName={shelterName} 
        onNotifications={onNotifications}
        onProfile={onProfile} 
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <StatsSection />
        <PetsSection pets={pets} onViewAll={onViewPets} />
        <ActiveRescuesSection />
        <MedicalTrackerSection 
          records={medicalRecords} 
          onViewDetails={() => onAction('medical')} 
        />
        <DonationsSection />
        <ImpactSection />
        <View style={styles.bottomSpacer} />
      </ScrollView>
      <QuickActionBar onAction={onAction} />
    </SafeAreaView>
  );
}

// Root container (Dashboard/Profile/Notifications/etc)
export default function ShelterHome({onLogout}) {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [pets, setPets] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const { userInfo } = useSelector((state) => state.user);
  const shelterName = userInfo?.user?.profileId?.shelterName || "Happy Paws Shelter";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [petsData, medicalData] = await Promise.all([
        getPets(),
        fetchAllMedicalRecords()
      ]);
      setPets(petsData);
      setMedicalRecords(medicalData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionId) => {
    setCurrentPage(actionId);
  };

  const handleNotifications = () => {
    setCurrentPage('notifications');
  };

  const goBack = () => {
    setCurrentPage('dashboard');
    fetchData(); // Refresh all data when coming back
  };

  switch (currentPage) {
    case 'profile':
      return (
        <ShelterProfile
          onBack={goBack}
          onLogout={onLogout}
          onOpenLostFound={() => setCurrentPage('lostFound')}
          onOpenSupport={() => setCurrentPage('supportUs')}
        />
      );
    case 'notifications':
      return <ShelterNotifications onBack={goBack} />;
    case 'rescue':
      return <AddRescue onBack={goBack} />;
    case 'pet':
      return <AddPet onBack={goBack} />;
    case 'pets':
      return <Pets onBack={goBack} onAddPet={() => setCurrentPage('pet')} />;
    case 'medical':
      return <Medical onBack={goBack} />;
    case 'task':
      return <TaskManager onBack={goBack} />;
    case 'lostFound':
      return <LostFoundScreen onBack={goBack} />;
    case 'supportUs':
      return <SupportUsScreen onBack={goBack} />;
    default:
      return (
        <ShelterDashboard
          onLogout={onLogout}
          shelterName={shelterName}
          onProfile={() => setCurrentPage('profile')}
          onNotifications={handleNotifications}
          onAction={handleAction}
          pets={pets}
          medicalRecords={medicalRecords}
          onViewPets={() => setCurrentPage('pets')}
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
    height: 30,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  shelterIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shelterName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  shelterRole: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerBtn: {
    padding: 10,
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

  // Sections
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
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
    paddingRight: 20,
    gap: 16,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    width: 140,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 6,
  },

  // Rescue Cards
  rescueCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  rescueImage: {
    width: 70,
    height: 70,
    borderRadius: 16,
    backgroundColor: COLORS.border,
  },
  rescueInfo: {
    flex: 1,
    marginLeft: 16,
  },
  rescueName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  rescueLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  rescueLocationText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  rescueBadges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rescueActions: {
    gap: 8,
  },
  rescueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
  },
  rescueBtnSecondary: {
    backgroundColor: COLORS.secondaryLight,
  },
  rescueBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Medical
  medicalGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  medicalCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  medicalIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  medicalCount: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
  },
  medicalLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  // Cards
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 16,
  },

  // Adoption
  adoptionStats: {
    display: 'none',
  },
  adoptionStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  adoptionStatValue: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
  },
  adoptionStatLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  adoptionStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  adoptionList: {
    gap: 10,
  },
  adoptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  adoptionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adoptionPetIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adoptionPetName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  adoptionApps: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Donations
  donationsGrid: {
    gap: 12,
  },
  donationsCard: {
    marginBottom: 0,
  },
  inventoryCard: {
    marginBottom: 0,
  },
  donationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  donorName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  donationDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  donationAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.success,
  },
  inventoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  inventoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inventoryName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  inventoryStock: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  inventoryUrgent: {
    color: COLORS.danger,
  },

  // Impact
  impactCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  impactItem: {
    paddingVertical: 16,
  },
  impactItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  impactIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  impactValueContainer: {
    flex: 1,
  },
  impactValue: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.text,
  },
  impactLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    minWidth: 35,
    textAlign: 'right',
  },

  // Quick Action Bar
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
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  // Pets Section Styles
  petsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  miniPetCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  miniPetImageWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  miniPetImage: {
    width: '100%',
    height: '100%',
  },
  miniPetName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  miniPetBreed: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  emptyPets: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyPetsText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
