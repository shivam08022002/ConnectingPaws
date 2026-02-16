import React, { useState } from 'react';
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
  warning: '#F39C12',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

const TABS = ['All', 'Processing', 'Shipped', 'Delivered'];

const ORDERS = [
  {id: 'ORD-2848', product: 'Premium Dog Food', qty: 3, amount: '₹3,897', status: 'Processing', date: 'Today', shelter: 'Happy Paws Shelter'},
  {id: 'ORD-2847', product: 'Premium Dog Food', qty: 2, amount: '₹2,598', status: 'Processing', date: 'Today', shelter: 'Care4Paws NGO'},
  {id: 'ORD-2846', product: 'Chew Toys Pack', qty: 1, amount: '₹499', status: 'Shipped', date: 'Yesterday', shelter: 'Happy Paws Shelter'},
  {id: 'ORD-2845', product: 'Dog Bed Large', qty: 1, amount: '₹2,499', status: 'Shipped', date: 'Yesterday', shelter: 'Stray Aid Foundation'},
  {id: 'ORD-2844', product: 'Grooming Kit', qty: 2, amount: '₹1,798', status: 'Delivered', date: '2 days ago', shelter: 'Happy Paws Shelter'},
  {id: 'ORD-2843', product: 'Premium Dog Food', qty: 5, amount: '₹6,495', status: 'Delivered', date: '3 days ago', shelter: 'Care4Paws NGO'},
];

function Header({onBack, title}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.filterBtn}>
        <Ionicons name="filter" size={20} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function TabBar({activeTab, onTabChange}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.tabBar}
      contentContainerStyle={styles.tabsRow}>
      {TABS.map(tab => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.tabActive]}
          onPress={() => onTabChange(tab)}>
          <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function StatusBadge({status}) {
  const colors = {
    Processing: {bg: '#FEF9E7', text: '#F39C12'},
    Shipped: {bg: '#EBF5FB', text: '#3498DB'},
    Delivered: {bg: '#E9F7EF', text: '#27AE60'},
  };
  const c = colors[status] || colors.Processing;
  return (
    <View style={[styles.statusBadge, {backgroundColor: c.bg}]}>
      <Text style={[styles.statusText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function OrderCard({item}) {
  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>{item.id}</Text>
        <StatusBadge status={item.status} />
      </View>
      <View style={styles.orderBody}>
        <View style={styles.orderInfo}>
          <Text style={styles.productName}>{item.product} × {item.qty}</Text>
          <View style={styles.shelterRow}>
            <Ionicons name="home-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.shelterName}>{item.shelter}</Text>
          </View>
          <Text style={styles.orderDate}>{item.date}</Text>
        </View>
        <Text style={styles.orderAmount}>{item.amount}</Text>
      </View>
      <View style={styles.orderActions}>
        {item.status === 'Processing' && (
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="cube-outline" size={16} color={COLORS.secondary} />
            <Text style={[styles.actionText, {color: COLORS.secondary}]}>Mark Shipped</Text>
          </TouchableOpacity>
        )}
        {item.status === 'Shipped' && (
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.accent} />
            <Text style={[styles.actionText, {color: COLORS.accent}]}>Mark Delivered</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="document-text-outline" size={16} color={COLORS.primary} />
          <Text style={[styles.actionText, {color: COLORS.primary}]}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Orders({onBack}) {
  const [activeTab, setActiveTab] = useState('All');

  const filteredOrders = activeTab === 'All' 
    ? ORDERS 
    : ORDERS.filter(o => o.status === activeTab);

  const stats = {
    processing: ORDERS.filter(o => o.status === 'Processing').length,
    shipped: ORDERS.filter(o => o.status === 'Shipped').length,
    delivered: ORDERS.filter(o => o.status === 'Delivered').length,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Orders" />
      
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.warning}]}>{stats.processing}</Text>
          <Text style={styles.statLabel}>Processing</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.secondary}]}>{stats.shipped}</Text>
          <Text style={styles.statLabel}>Shipped</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.accent}]}>{stats.delivered}</Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
      </View>

      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredOrders.map(order => (
          <OrderCard key={order.id} item={order} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.background},
  scrollView: {flex: 1},
  scrollContent: {padding: 16, paddingBottom: 40},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 8},
  headerTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  filterBtn: {padding: 8},
  statsBar: {
    flexDirection: 'row', backgroundColor: COLORS.white, paddingVertical: 12,
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  statItem: {flex: 1, alignItems: 'center'},
  statValue: {fontSize: 20, fontWeight: '900'},
  statLabel: {fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2},
  tabBar: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexGrow: 0,
    flexShrink: 0,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tab: {
    alignSelf: 'flex-start',
    flexGrow: 0,
    flexShrink: 0,
    paddingHorizontal: 16,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  tabActive: {backgroundColor: COLORS.primary},
  tabText: {fontSize: 13, fontWeight: '600', color: COLORS.textSecondary},
  tabTextActive: {color: COLORS.white, fontWeight: '700'},
  orderCard: {
    backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  orderHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10},
  orderId: {fontSize: 15, fontWeight: '800', color: COLORS.text},
  statusBadge: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6},
  statusText: {fontSize: 11, fontWeight: '700'},
  orderBody: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'},
  orderInfo: {flex: 1},
  productName: {fontSize: 14, fontWeight: '600', color: COLORS.text},
  shelterRow: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4},
  shelterName: {fontSize: 12, color: COLORS.textSecondary},
  orderDate: {fontSize: 11, color: COLORS.textMuted, marginTop: 4},
  orderAmount: {fontSize: 16, fontWeight: '800', color: COLORS.primary},
  orderActions: {flexDirection: 'row', gap: 12, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border},
  actionBtn: {flexDirection: 'row', alignItems: 'center', gap: 4},
  actionText: {fontSize: 12, fontWeight: '700'},
});
