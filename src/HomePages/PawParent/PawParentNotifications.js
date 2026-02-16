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
    title: 'Vaccination Drive',
    description: 'Free vaccination camp for stray dogs this weekend',
    distance: '2km away',
    date: 'Dec 25, 2025',
    type: 'event',
    isNew: true,
  },
  {
    id: '2',
    title: 'New Shelter Opening',
    description: 'Green Valley Animal Shelter now open for visits',
    distance: '5km away',
    date: 'Dec 22, 2025',
    type: 'announcement',
    isNew: true,
  },
  {
    id: '3',
    title: 'Adoption Fair',
    description: 'Meet your new furry friend this weekend',
    distance: '1.5km away',
    date: 'Dec 21, 2025',
    type: 'event',
    isNew: false,
  },
  {
    id: '4',
    title: 'Feeding Program',
    description: 'Community feeding initiative for strays needs volunteers',
    distance: '3km away',
    date: 'Dec 20, 2025',
    type: 'program',
    isNew: false,
  },
  {
    id: '5',
    title: 'Report Update',
    description: 'Your stray dog report #1234 has been resolved',
    distance: '',
    date: 'Dec 19, 2025',
    type: 'update',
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
      case 'event':
        return 'calendar';
      case 'announcement':
        return 'megaphone';
      case 'program':
        return 'heart';
      case 'update':
        return 'checkmark-circle';
      default:
        return 'notifications';
    }
  };

  const getIconColor = type => {
    switch (type) {
      case 'event':
        return COLORS.primary;
      case 'announcement':
        return COLORS.secondary;
      case 'program':
        return COLORS.accent;
      case 'update':
        return COLORS.warning;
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
        <View style={styles.notifFooter}>
          {item.distance ? (
            <View style={styles.distanceWrap}>
              <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
              <Text style={styles.distanceText}>{item.distance}</Text>
            </View>
          ) : null}
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function PawParentNotifications({onBack}) {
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
    marginBottom: 8,
  },
  notifFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  distanceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
