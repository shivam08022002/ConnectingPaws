import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS = {
  primary: '#2E7D32',
  primaryLight: '#E8F5E9',
  secondary: '#1976D2',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  accentLight: '#FBE9E7',
  warning: '#FFB74D',
  warningLight: '#FFF8E1',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const DUMMY_NOTIFICATIONS = [
  {
    id: '1',
    title: 'New Task Assigned',
    description: 'You have been assigned to Morning Feeding duty tomorrow',
    time: '2 hours ago',
    type: 'task',
    isNew: true,
  },
  {
    id: '2',
    title: 'Schedule Update',
    description: 'Your shift on Saturday has been moved to 10 AM',
    time: '5 hours ago',
    type: 'schedule',
    isNew: true,
  },
  {
    id: '3',
    title: 'New Animal Arrival',
    description: 'A new rescue dog "Bruno" needs care and attention',
    time: 'Yesterday',
    type: 'animal',
    isNew: false,
  },
  {
    id: '4',
    title: 'Training Session',
    description: 'Basic first aid training scheduled for next week',
    time: '2 days ago',
    type: 'training',
    isNew: false,
  },
  {
    id: '5',
    title: 'Appreciation',
    description: 'Thank you for completing 100 volunteer hours!',
    time: '3 days ago',
    type: 'achievement',
    isNew: false,
  },
];

function Header({onBack, title}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.markReadBtn}>
        <Text style={styles.markReadText}>Mark all read</Text>
      </TouchableOpacity>
    </View>
  );
}

function NotificationCard({item}) {
  const getIcon = type => {
    switch (type) {
      case 'task':
        return 'clipboard';
      case 'schedule':
        return 'calendar';
      case 'animal':
        return 'paw';
      case 'training':
        return 'school';
      case 'achievement':
        return 'trophy';
      default:
        return 'notifications';
    }
  };

  const getIconColor = type => {
    switch (type) {
      case 'task':
        return COLORS.primary;
      case 'schedule':
        return COLORS.secondary;
      case 'animal':
        return COLORS.accent;
      case 'training':
        return COLORS.warning;
      case 'achievement':
        return '#9C27B0';
      default:
        return COLORS.textSecondary;
    }
  };

  return (
    <TouchableOpacity style={[styles.notifCard, item.isNew && styles.notifCardNew]}>
      <View style={[styles.notifIconWrap, {backgroundColor: getIconColor(item.type) + '20'}]}>
        <Ionicons name={getIcon(item.type)} size={22} color={getIconColor(item.type)} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={styles.notifTitle}>{item.title}</Text>
          {item.isNew && <View style={styles.newBadge} />}
        </View>
        <Text style={styles.notifDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.timeText}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function VolunteerNotifications({onBack}) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Notifications" />
      <FlatList
        data={DUMMY_NOTIFICATIONS}
        keyExtractor={item => item.id}
        renderItem={({item}) => <NotificationCard item={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  markReadBtn: {
    padding: 8,
  },
  markReadText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  listContent: {
    padding: 16,
  },
  notifCard: {
    flexDirection: 'row',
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
  notifCardNew: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  notifIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notifContent: {
    flex: 1,
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  newBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 8,
  },
  notifDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 6,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
