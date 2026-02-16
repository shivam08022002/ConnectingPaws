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
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  accentLight: '#FBE9E7',
  warning: '#FFB74D',
  danger: '#E57373',
  success: '#81C784',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const NOTIFICATIONS = [
  {
    id: '1',
    type: 'rescue',
    title: 'New Rescue Request',
    message: 'A dog has been reported injured near Sector 15, Noida. Immediate attention required.',
    time: '5 min ago',
    read: false,
    icon: 'alert-circle',
    color: COLORS.danger,
  },
  {
    id: '2',
    type: 'adoption',
    title: 'Adoption Application',
    message: 'New adoption application received for Luna from Rahul Sharma.',
    time: '1 hour ago',
    read: false,
    icon: 'heart',
    color: COLORS.accent,
  },
  {
    id: '3',
    type: 'volunteer',
    title: 'Volunteer Check-in',
    message: 'Priya Sharma has checked in for morning feeding duty.',
    time: '2 hours ago',
    read: true,
    icon: 'people',
    color: COLORS.secondary,
  },
  {
    id: '4',
    type: 'medical',
    title: 'Vaccination Reminder',
    message: 'Bruno is due for rabies vaccination today.',
    time: '3 hours ago',
    read: true,
    icon: 'medkit',
    color: COLORS.primary,
  },
  {
    id: '5',
    type: 'donation',
    title: 'New Donation Received',
    message: 'Anonymous donated ₹5,000 to the shelter.',
    time: '5 hours ago',
    read: true,
    icon: 'cash',
    color: COLORS.success,
  },
  {
    id: '6',
    type: 'inventory',
    title: 'Low Stock Alert',
    message: 'Dog food (Adult) is running low. Only 2 bags remaining.',
    time: 'Yesterday',
    read: true,
    icon: 'warning',
    color: COLORS.warning,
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

export default function ShelterNotifications({onBack}) {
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
  markAllBtn: {
    padding: 8,
  },
  markAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  summaryBar: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  summaryText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryBold: {
    fontWeight: '700',
    color: COLORS.primary,
  },

  notifItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  notifUnread: {
    backgroundColor: '#F8FDF8',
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
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 8,
  },
  notifMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  notifTime: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 6,
  },
});
