// Imports
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getMyTasksApi } from '../../apiServices';
import VolunteerNotifications from './VolunteerNotifications';
import VolunteerProfile from './VolunteerProfile';
import VolunteerTaskManager from './VolunteerTaskManager';
import LostFoundScreen from '../Common/LostFoundScreen';
import SupportUsScreen from '../Common/SupportUsScreen';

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
const DUMMY_STATS = [
  {id: '1', label: 'Hours This Month', value: '24', icon: 'time', color: COLORS.primary},
  {id: '2', label: 'Tasks Completed', value: '12', icon: 'checkmark-circle', color: COLORS.secondary},
  {id: '3', label: 'Animals Helped', value: '8', icon: 'paw', color: COLORS.accent},
  {id: '4', label: 'Upcoming Tasks', value: '3', icon: 'calendar', color: COLORS.warning},
];

const DUMMY_TASKS = [
  {
    id: '1',
    title: 'Morning Feeding',
    location: 'Main Shelter',
    time: '08:00 AM',
    date: 'Today',
    status: 'Pending',
    priority: 'High',
  },
  {
    id: '2',
    title: 'Dog Walking',
    location: 'Kennel Area',
    time: '10:00 AM',
    date: 'Today',
    status: 'In Progress',
    priority: 'Medium',
  },
  {
    id: '3',
    title: 'Vet Assistance',
    location: 'Clinic',
    time: '02:00 PM',
    date: 'Today',
    status: 'Upcoming',
    priority: 'High',
  },
  {
    id: '4',
    title: 'Evening Feeding',
    location: 'Main Shelter',
    time: '06:00 PM',
    date: 'Tomorrow',
    status: 'Upcoming',
    priority: 'Medium',
  },
];

const DUMMY_ANIMALS = [
  {
    id: '1',
    name: 'Max',
    type: 'Dog',
    breed: 'Golden Retriever',
    status: 'Needs Walking',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=150',
    age: '3 years',
  },
  {
    id: '2',
    name: 'Luna',
    type: 'Dog',
    breed: 'Labrador',
    status: 'Needs Grooming',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=150',
    age: '2 years',
  },
  {
    id: '3',
    name: 'Bruno',
    type: 'Dog',
    breed: 'German Shepherd',
    status: 'Medical Care',
    image: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=150',
    age: '4 years',
  },
];

function Header({title, subtitle, onNotifications, onProfile}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.headerIcon}>
          <Ionicons name="heart" size={20} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerBtn} onPress={onNotifications}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          <View style={styles.notifBadge}>
            <Text style={styles.notifBadgeText}>2</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={onProfile}>
          <Ionicons name="person-circle-outline" size={28} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Bottom tab bar
function QuickActionBar({activeTab, onTabChange, onTasks}) {
  const tabs = [
    {id: 'tasks', label: 'Tasks', icon: 'clipboard'},
    {id: 'pets', label: 'Pets', icon: 'paw'},
    {id: 'manage', label: 'Manage', icon: 'list'},
  ];

  return (
    // Bottom navigation
    <View style={styles.quickActionBar}>
      {tabs.map(tab => (
        <TouchableOpacity
          key={tab.id}
          style={styles.quickAction}
          onPress={() => {
            if (tab.id === 'manage') {
              onTasks();
            } else {
              onTabChange(tab.id);
            }
          }}>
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

function getStatusColor(status) {
  const s = status?.toLowerCase();
  switch (s) {
    case 'completed':
    case 'done':
      return {bg: COLORS.primaryLight, text: COLORS.primary};
    case 'in progress':
    case 'ongoing':
      return {bg: COLORS.warningLight, text: COLORS.warning};
    case 'pending':
    case 'scheduled':
    case 'upcoming':
      return {bg: COLORS.secondaryLight, text: COLORS.secondary};
    case 'cancelled':
      return {bg: COLORS.danger + '20', text: COLORS.danger};
    default:
      return {bg: COLORS.border, text: COLORS.textSecondary};
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'High':
      return COLORS.danger;
    case 'Medium':
      return COLORS.warning;
    default:
      return COLORS.textSecondary;
  }
}

function HomeScreen({onTasks}) {
  const [tasks, setTasks] = useState(DUMMY_TASKS);
  const [adminTasks, setAdminTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminTasks();
  }, []);

  const fetchAdminTasks = async () => {
    try {
      setLoading(true);
      const apiTasks = await getMyTasksApi();
      
      const normalizedApiTasks = apiTasks.map(task => {
        // Handle time range if both start and end exist
        let displayTime = task.startTime || '09:00 AM';
        if (task.startTime && task.endTime) {
          displayTime = `${task.startTime} - ${task.endTime}`;
        }

        // Format status for display (capitalize first letter)
        const displayStatus = task.status 
          ? task.status.charAt(0).toUpperCase() + task.status.slice(1)
          : 'Upcoming';

        return {
          id: task._id || task.id,
          title: task.title || task.name || 'Untitled Task',
          location: task.location || 'Shelter',
          time: displayTime,
          date: task.date || 'Today',
          status: displayStatus,
          priority: task.priority || 'Medium',
        };
      });

      setAdminTasks(normalizedApiTasks);
    } catch (error) {
      console.error('Error fetching admin tasks:', error);
      setAdminTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const renderTaskItem = ({item}) => (
    <View style={styles.taskCard}>
      <View style={styles.taskLeft}>
        <View style={styles.taskHeader}>
          <Text style={styles.taskTitle}>{item.title}</Text>
          <View style={styles.priorityDot}>
            <View
              style={[
                styles.dot,
                {backgroundColor: getPriorityColor(item.priority)},
              ]}
            />
          </View>
        </View>
        <View style={styles.taskMeta}>
          <View style={styles.taskMetaItem}>
            <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.taskMetaText}>{item.location}</Text>
          </View>
          <View style={styles.taskMetaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.taskMetaText}>{item.time}</Text>
          </View>
        </View>
        <Text style={styles.taskDate}>{item.date}</Text>
      </View>
      <View
        style={[
          styles.statusBadge,
          {backgroundColor: getStatusColor(item.status).bg},
        ]}>
        <Text
          style={[styles.statusText, {color: getStatusColor(item.status).text}]}>
          {item.status}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.screenContent}>
      <StatsSection />
      
      {/* My Tasks Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Tasks</Text>
          <TouchableOpacity onPress={onTasks}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={tasks.slice(0, 3)}
          keyExtractor={item => item.id}
          scrollEnabled={false}
          renderItem={renderTaskItem}
        />
      </View>

      {/* Admin Assigned Tasks Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Admin Assigned Tasks</Text>
        </View>
        
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 20 }} />
        ) : adminTasks.length > 0 ? (
          <FlatList
            data={adminTasks.slice(0, 5)}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            renderItem={renderTaskItem}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No admin tasks assigned yet</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function AnimalsScreen() {
  return (
    <View style={styles.screenContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Animals in Care</Text>
          <TouchableOpacity>
            <Ionicons name="search" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        <FlatList
          data={DUMMY_ANIMALS}
          keyExtractor={item => item.id}
          scrollEnabled={false}
          renderItem={({item}) => (
            <View style={styles.animalCard}>
              <Image source={{uri: item.image}} style={styles.animalImage} />
              <View style={styles.animalInfo}>
                <Text style={styles.animalName}>{item.name}</Text>
                <Text style={styles.animalBreed}>{item.breed}</Text>
                <Text style={styles.animalAge}>{item.age}</Text>
                <View style={styles.animalStatusWrap}>
                  <View style={styles.animalStatusBadge}>
                    <Text style={styles.animalStatusText}>{item.status}</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={styles.viewBtn}>
                <Text style={styles.viewBtnText}>View</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </View>
  );
}

function VolunteerDashboard({activeTab, onTabChange, onNotifications, onProfile, onTasks}) {
  const renderScreen = () => {
    switch (activeTab) {
      case 'tasks':
        return <HomeScreen onTasks={onTasks} />;
      case 'pets':
        return <AnimalsScreen />;
      default:
        return <HomeScreen onTasks={onTasks} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Connecting Paws"
        subtitle="Volunteer Dashboard"
        onNotifications={onNotifications}
        onProfile={onProfile}
      />
      <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
        {renderScreen()}
        <View style={styles.bottomSpacer} />
      </ScrollView>
      <QuickActionBar 
        activeTab={activeTab} 
        onTabChange={onTabChange}
        onTasks={onTasks}
      />
    </SafeAreaView>
  );
}

// Root container (Dashboard/Profile/Notifications/Tasks)
export default function VolunteerHome({onLogout}) {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('tasks');

  const goBack = () => setCurrentPage('dashboard');

  switch (currentPage) {
    case 'profile':
      return (
        <VolunteerProfile
          onBack={goBack}
          onLogout={onLogout}
          onOpenLostFound={() => setCurrentPage('lostFound')}
          onOpenSupport={() => setCurrentPage('supportUs')}
        />
      );
    case 'notifications':
      return <VolunteerNotifications onBack={goBack} />;
    case 'lostFound':
      return <LostFoundScreen onBack={goBack} />;
    case 'supportUs':
      return <SupportUsScreen onBack={goBack} />;
    case 'tasks':
      return <VolunteerTaskManager onBack={goBack} />;
    default:
      return (
        <VolunteerDashboard
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onNotifications={() => setCurrentPage('notifications')}
          onProfile={() => setCurrentPage('profile')}
          onTasks={() => setCurrentPage('tasks')}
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
  bottomSpacer: {
    height: 100,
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

  // Sections
  section: {
    marginTop: 16,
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
    marginBottom: 12,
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

  // Tasks
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  taskLeft: {
    flex: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  priorityDot: {
    marginLeft: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 4,
  },
  taskMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  taskMetaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  taskDate: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginLeft: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Animals
  animalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  animalImage: {
    width: 70,
    height: 70,
    borderRadius: 14,
    backgroundColor: COLORS.border,
  },
  animalInfo: {
    flex: 1,
    marginLeft: 14,
  },
  animalName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  animalBreed: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  animalAge: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  animalStatusWrap: {
    marginTop: 6,
  },
  animalStatusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  animalStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },

  // Schedule
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayTextActive: {
    color: COLORS.white,
  },
  scheduleList: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  scheduleTime: {
    width: 70,
  },
  scheduleTimeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  scheduleLine: {
    width: 2,
    height: 40,
    backgroundColor: COLORS.primaryLight,
    marginHorizontal: 12,
    borderRadius: 1,
  },
  scheduleContent: {
    flex: 1,
  },
  scheduleTask: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  scheduleLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scheduleLocationText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  emptyState: {
    padding: 24,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
