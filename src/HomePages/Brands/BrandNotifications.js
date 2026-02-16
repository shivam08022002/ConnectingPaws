import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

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
  danger: '#E74C3C',
  success: '#2ECC71',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

const NOTIFICATIONS = [
  {
    id: '1',
    type: 'order',
    title: 'New Order Received',
    message: 'Order #ORD-2848 for Premium Dog Food (3 units) from Happy Paws Shelter.',
    time: '10 min ago',
    read: false,
    icon: 'cart',
    color: COLORS.primary,
  },
  {
    id: '2',
    type: 'sponsorship',
    title: 'Sponsorship Milestone',
    message: 'Your "Feeding Zone - Sector 15" sponsorship has reached 75% of its goal!',
    time: '1 hour ago',
    read: false,
    icon: 'heart',
    color: COLORS.purple,
  },
  {
    id: '3',
    type: 'review',
    title: 'New Review',
    message: 'Happy Paws Shelter left a 5-star review for Premium Dog Food.',
    time: '3 hours ago',
    read: false,
    icon: 'star',
    color: COLORS.warning,
  },
  {
    id: '4',
    type: 'stock',
    title: 'Low Stock Alert',
    message: 'Chew Toys Pack is running low. Only 23 units remaining.',
    time: '5 hours ago',
    read: true,
    icon: 'warning',
    color: COLORS.danger,
  },
  {
    id: '5',
    type: 'campaign',
    title: 'Campaign Starting Soon',
    message: 'Your "Buy 1 Get 1 Free" campaign starts in 3 days.',
    time: 'Yesterday',
    read: true,
    icon: 'megaphone',
    color: COLORS.accent,
  },
];

function Header({onBack, title}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.markAllBtn}>
        <Text style={styles.markAllText}>Mark all read</Text>
      </TouchableOpacity>
    </View>
  );
}

function NotificationItem({item}) {
  return (
    <TouchableOpacity style={[styles.notifItem, !item.read && styles.notifUnread]}>
      <View style={[styles.notifIconWrap, {backgroundColor: item.color + '20'}]}>
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={styles.notifTitle}>{item.title}</Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
        <Text style={styles.notifTime}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function BrandNotifications({onBack}) {
  const unreadCount = NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Notifications" />
      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          You have <Text style={styles.summaryBold}>{unreadCount} unread</Text> notifications
        </Text>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {NOTIFICATIONS.map(item => (
          <NotificationItem key={item.id} item={item} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.background},
  scrollView: {flex: 1},
  scrollContent: {paddingBottom: 40},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 8},
  headerTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  markAllBtn: {padding: 8},
  markAllText: {fontSize: 13, fontWeight: '700', color: COLORS.primary},
  summaryBar: {backgroundColor: COLORS.primaryLight, paddingVertical: 12, paddingHorizontal: 16},
  summaryText: {fontSize: 14, color: COLORS.textSecondary},
  summaryBold: {fontWeight: '700', color: COLORS.primary},
  notifItem: {
    flexDirection: 'row', padding: 16, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  notifUnread: {backgroundColor: '#FEF9E7'},
  notifIconWrap: {
    width: 44, height: 44, borderRadius: 12, alignItems: 'center',
    justifyContent: 'center', marginRight: 12,
  },
  notifContent: {flex: 1},
  notifHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  notifTitle: {fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1},
  unreadDot: {width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginLeft: 8},
  notifMessage: {fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18},
  notifTime: {fontSize: 12, color: COLORS.textMuted, marginTop: 6},
});
