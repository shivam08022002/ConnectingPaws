import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { createBrandCampaign, getMyBrandCampaigns } from '../../apiServices';

const COLORS = {
  primary: '#E67E22',
  primaryLight: '#FDF2E9',
  secondary: '#3498DB',
  accent: '#27AE60',
  accentLight: '#E9F7EF',
  warning: '#F39C12',
  warningLight: '#FEF9E7',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

const CAMPAIGNS = [
  {id: '1', title: 'Summer Sale - 20% Off', status: 'Active', startDate: 'Dec 15', endDate: 'Dec 25', discount: '20%'},
  {id: '2', title: 'Buy 1 Get 1 Free', status: 'Scheduled', startDate: 'Dec 23', endDate: 'Dec 30', discount: 'BOGO'},
  {id: '3', title: 'New Year Special', status: 'Draft', startDate: 'Jan 1', endDate: 'Jan 7', discount: '30%'},
];

const CAMPAIGN_TYPES = [
  {id: 'Percentage', label: 'Percentage Off', icon: 'pricetag-outline'},
  {id: 'BOGO', label: 'Buy 1 Get 1', icon: 'gift-outline'},
  {id: 'Flat', label: 'Flat Discount', icon: 'cash-outline'},
];

function Header({onBack, title, onAdd}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
        <Ionicons name="add" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function StatusBadge({status}) {
  const colors = {
    Active: {bg: COLORS.accentLight, text: COLORS.accent},
    Scheduled: {bg: COLORS.warningLight, text: COLORS.warning},
    Draft: {bg: '#ECF0F1', text: COLORS.textSecondary},
  };
  const c = colors[status] || colors.Draft;
  return (
    <View style={[styles.statusBadge, {backgroundColor: c.bg}]}>
      <Text style={[styles.statusText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function CampaignCard({item, onEdit}) {
  return (
    <View style={styles.campaignCard}>
      <View style={styles.campaignHeader}>
        <View style={styles.campaignIconWrap}>
          <Ionicons name="megaphone" size={20} color={COLORS.accent} />
        </View>
        <View style={styles.campaignInfo}>
          <Text style={styles.campaignTitle}>{item.title}</Text>
          <Text style={styles.campaignDates}>
            {new Date(item.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(item.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
        </View>
        <StatusBadge status={item.status} />
      </View>
      <View style={styles.campaignBody}>
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{item.discount}</Text>
        </View>
        <View style={styles.campaignActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)}>
            <Ionicons name="create-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
          {item.status === 'Draft' && (
            <TouchableOpacity style={[styles.actionBtn, styles.publishBtn]}>
              <Text style={styles.publishText}>Publish</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

function CreateCampaignModal({visible, onClose, onCreate, isSubmitting}) {
  const [title, setTitle] = useState('');
  const [discountValue, setDiscountValue] = useState('');
  const [type, setType] = useState('Percentage');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  if (!visible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create Campaign</Text>
          <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.modalBody}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Campaign Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Summer Sale"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Campaign Type</Text>
            <View style={styles.typesRow}>
              {CAMPAIGN_TYPES.map(t => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.typeBtn, type === t.id && styles.typeBtnActive]}
                  onPress={() => setType(t.id)}
                  disabled={isSubmitting}>
                  <Ionicons name={t.icon} size={18} color={type === t.id ? COLORS.white : COLORS.accent} />
                  <Text style={[styles.typeText, type === t.id && styles.typeTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Discount Value</Text>
            <TextInput
              style={styles.input}
              placeholder={type === 'Percentage' ? 'e.g., 20' : 'e.g., 500'}
              placeholderTextColor={COLORS.textMuted}
              value={discountValue}
              onChangeText={setDiscountValue}
              keyboardType="numeric"
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, {flex: 1, marginRight: 8}]}>
              <Text style={styles.label}>Start Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textMuted}
                value={startDate}
                onChangeText={setStartDate}
                editable={!isSubmitting}
              />
            </View>
            <View style={[styles.inputGroup, {flex: 1, marginLeft: 8}]}>
              <Text style={styles.label}>End Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textMuted}
                value={endDate}
                onChangeText={setEndDate}
                editable={!isSubmitting}
              />
            </View>
          </View>
        </ScrollView>
        <TouchableOpacity
          style={[styles.createBtn, isSubmitting && styles.createBtnDisabled]}
          disabled={isSubmitting}
          onPress={() => {
            if (title.trim() && discountValue && startDate && endDate) {
              onCreate({title, discountValue, type, startDate, endDate});
              setTitle('');
              setDiscountValue('');
              setStartDate('');
              setEndDate('');
            } else {
              Alert.alert('Error', 'Please fill all fields');
            }
          }}>
          {isSubmitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.createBtnText}>Create Campaign</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Campaign({onBack, onRefresh}) {
  const [showModal, setShowModal] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const data = await getMyBrandCampaigns();
      if (data) {
        // Map API data to UI format if needed
        const formattedData = data.map(c => ({
          ...c,
          id: c._id || c.id,
          status: c.status || 'Active',
          discount: c.type === 'Percentage' ? `${c.discountValue}%` : c.type === 'BOGO' ? 'BOGO' : `₹${c.discountValue}`,
        }));
        setCampaigns([...CAMPAIGNS, ...formattedData]);
      } else {
        setCampaigns(CAMPAIGNS);
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      setCampaigns(CAMPAIGNS);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async ({title, discountValue, type, startDate, endDate}) => {
    setIsSubmitting(true);
    try {
      const data = {
        title: title.trim(),
        type: type,
        discountValue: Number(discountValue) || 0,
        startDate: startDate,
        endDate: endDate,
      };

      await createBrandCampaign(data);
      if (onRefresh) await onRefresh();
      await fetchCampaigns(); // Refresh local list from API
      
      setShowModal(false);
      Alert.alert('Success', 'Campaign created successfully!');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create campaign');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    Alert.alert('Edit Campaign', `Editing "${item.title}"`, [{text: 'OK'}]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Campaigns" onAdd={() => setShowModal(true)} />
      
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.accent}]}>
            {campaigns.filter(c => c.status === 'Active').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.warning}]}>
            {campaigns.filter(c => c.status === 'Scheduled').length}
          </Text>
          <Text style={styles.statLabel}>Scheduled</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.textSecondary}]}>
            {campaigns.filter(c => c.status === 'Draft').length}
          </Text>
          <Text style={styles.statLabel}>Drafts</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {isLoading ? (
          <ActivityIndicator color={COLORS.accent} style={{marginTop: 40}} />
        ) : (
          campaigns.map((item, index) => (
            <CampaignCard 
              key={item.id || index} 
              item={item} 
              onEdit={handleEdit} 
            />
          ))
        )}
      </ScrollView>

      <CreateCampaignModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreate}
        isSubmitting={isSubmitting}
      />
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
  addBtn: {padding: 8},
  statsBar: {
    flexDirection: 'row', backgroundColor: COLORS.white, paddingVertical: 12,
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  statItem: {flex: 1, alignItems: 'center'},
  statValue: {fontSize: 20, fontWeight: '900'},
  statLabel: {fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2},
  campaignCard: {
    backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  campaignHeader: {flexDirection: 'row', alignItems: 'center'},
  campaignIconWrap: {
    width: 40, height: 40, borderRadius: 10, backgroundColor: COLORS.accentLight,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  campaignInfo: {flex: 1},
  campaignTitle: {fontSize: 15, fontWeight: '700', color: COLORS.text},
  campaignDates: {fontSize: 12, color: COLORS.textSecondary, marginTop: 2},
  statusBadge: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6},
  statusText: {fontSize: 11, fontWeight: '700'},
  campaignBody: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border},
  discountBadge: {backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8},
  discountText: {fontSize: 14, fontWeight: '800', color: COLORS.primary},
  campaignActions: {flexDirection: 'row', gap: 8},
  actionBtn: {padding: 8, borderRadius: 8, backgroundColor: COLORS.background},
  publishBtn: {backgroundColor: COLORS.accent, paddingHorizontal: 12},
  publishText: {fontSize: 12, fontWeight: '700', color: COLORS.white},
  modalOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20,
  },
  modal: {backgroundColor: COLORS.white, borderRadius: 20, padding: 20, maxHeight: '80%'},
  modalHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20},
  modalTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  modalBody: {marginBottom: 20},
  row: {flexDirection: 'row', alignItems: 'center'},
  inputGroup: {marginBottom: 16},
  label: {fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8},
  input: {
    backgroundColor: COLORS.background, borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 15, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border,
  },
  typesRow: {gap: 8},
  typeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16,
    borderRadius: 10, backgroundColor: COLORS.background, marginBottom: 8,
  },
  typeBtnActive: {backgroundColor: COLORS.accent},
  typeText: {fontSize: 14, fontWeight: '600', color: COLORS.text},
  typeTextActive: {color: COLORS.white},
  createBtn: {backgroundColor: COLORS.accent, paddingVertical: 16, borderRadius: 14, alignItems: 'center'},
  createBtnDisabled: {opacity: 0.7},
  createBtnText: {fontSize: 16, fontWeight: '800', color: COLORS.white},
});
