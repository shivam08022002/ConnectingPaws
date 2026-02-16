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
import { createBrandSponsor, getMyBrandSponsors } from '../../apiServices';

const COLORS = {
  primary: '#E67E22',
  primaryLight: '#FDF2E9',
  secondary: '#3498DB',
  accent: '#27AE60',
  purple: '#9B59B6',
  purpleLight: '#F5EEF8',
  white: '#FFFFFF',
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textMuted: '#BDC3C7',
  border: '#ECF0F1',
};

const SPONSOR_TYPES = [
  {id: 'Feeding', label: 'Feeding Zone', icon: 'restaurant', desc: 'Sponsor meals for street dogs'},
  {id: 'Vaccination', label: 'Vaccination Drive', icon: 'medkit', desc: 'Fund vaccination programs'},
  {id: 'Sterilization', label: 'Sterilization Camp', icon: 'medical', desc: 'Support sterilization efforts'},
  {id: 'Shelter Support', label: 'Shelter Support', icon: 'home', desc: 'Help maintain shelter facilities'},
];

const DUMMY_SPONSORSHIPS = [
  {id: '1', title: 'Feeding Zone - Sector 15', progress: 75, targetAmount: 50000, raisedAmount: 37500},
  {id: '2', title: 'Vaccination Drive', progress: 60, targetAmount: 30000, raisedAmount: 18000},
];

function Header({onBack, title}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{width: 40}} />
    </View>
  );
}

function SponsorTypeCard({item, selected, onSelect}) {
  return (
    <TouchableOpacity
      style={[styles.typeCard, selected && styles.typeCardActive]}
      onPress={() => onSelect(item.id)}>
      <View style={[styles.typeIconWrap, selected && styles.typeIconWrapActive]}>
        <Ionicons name={item.icon} size={24} color={selected ? COLORS.white : COLORS.purple} />
      </View>
      <Text style={[styles.typeLabel, selected && styles.typeLabelActive]}>{item.label}</Text>
      <Text style={styles.typeDesc}>{item.desc}</Text>
    </TouchableOpacity>
  );
}

function ActiveSponsorCard({item}) {
  const progress = item.progress || Math.min(Math.round(((item.raisedAmount || 0) / (item.targetAmount || 1)) * 100), 100);
  
  return (
    <View style={styles.activeCard}>
      <View style={styles.activeHeader}>
        <Ionicons name="heart" size={18} color={COLORS.purple} />
        <Text style={styles.activeTitle}>{item.title}</Text>
      </View>
      <View style={styles.progressRow}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, {width: `${progress}%`}]} />
        </View>
        <Text style={styles.progressText}>{progress}%</Text>
      </View>
      <View style={styles.amountRow}>
        <Text style={styles.raisedText}>₹{item.raisedAmount || 0} raised</Text>
        <Text style={styles.targetText}>of ₹{item.targetAmount}</Text>
      </View>
    </View>
  );
}

export default function Sponsor({onBack, onRefresh}) {
  const [selectedType, setSelectedType] = useState('Feeding');
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSponsors, setActiveSponsors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActiveSponsors();
  }, []);

  const fetchActiveSponsors = async () => {
    try {
      const data = await getMyBrandSponsors();
      if (data) {
        setActiveSponsors([...DUMMY_SPONSORSHIPS, ...data]);
      } else {
        setActiveSponsors(DUMMY_SPONSORSHIPS);
      }
    } catch (error) {
      console.error('Error fetching sponsors:', error);
      setActiveSponsors(DUMMY_SPONSORSHIPS);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter sponsorship title');
      return;
    }
    if (!targetAmount.trim()) {
      Alert.alert('Error', 'Please enter sponsorship amount');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = {
        title: title,
        type: selectedType,
        targetAmount: Number(targetAmount),
      };

      await createBrandSponsor(data);
      if (onRefresh) await onRefresh();
      await fetchActiveSponsors(); // Refresh local list too
      
      Alert.alert(
        'Sponsorship Created',
        `Your ${SPONSOR_TYPES.find(t => t.id === selectedType)?.label} sponsorship of ₹${targetAmount} has been created.`,
        [{text: 'OK', onPress: () => {
          setTitle('');
          setTargetAmount('');
        }}]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create sponsorship');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Sponsor Program" />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Active Sponsorships</Text>
          {isLoading ? (
            <ActivityIndicator color={COLORS.purple} style={{marginTop: 20}} />
          ) : activeSponsors.length > 0 ? (
            activeSponsors.map(item => (
              <ActiveSponsorCard key={item.id || item._id} item={item} />
            ))
          ) : (
            <Text style={styles.emptyText}>No active sponsorships found</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Create New Sponsorship</Text>
          <Text style={styles.sectionSubtitle}>Select sponsorship type</Text>
          <View style={styles.typesGrid}>
            {SPONSOR_TYPES.map(item => (
              <SponsorTypeCard
                key={item.id}
                item={item}
                selected={selectedType === item.id}
                onSelect={setSelectedType}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sponsorship Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Feeding Zone - Sector 15"
                placeholderTextColor={COLORS.textMuted}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Target Amount (₹)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter amount"
                placeholderTextColor={COLORS.textMuted}
                value={targetAmount}
                onChangeText={setTargetAmount}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} 
          onPress={handleCreate}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="heart" size={20} color={COLORS.white} />
              <Text style={styles.submitText}>Create Sponsorship</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.background},
  scrollView: {flex: 1},
  scrollContent: {paddingBottom: 100},
  bottomSpacer: {height: 20},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 8},
  headerTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  emptyText: {fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 20, fontStyle: 'italic'},
  section: {marginTop: 20, paddingHorizontal: 16},
  sectionTitle: {fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 8},
  sectionSubtitle: {fontSize: 13, color: COLORS.textSecondary, marginBottom: 12},
  card: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  activeCard: {
    backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  activeHeader: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10},
  activeTitle: {fontSize: 14, fontWeight: '700', color: COLORS.text},
  progressRow: {flexDirection: 'row', alignItems: 'center', gap: 10},
  progressBar: {flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden'},
  progressFill: {height: '100%', backgroundColor: COLORS.purple, borderRadius: 4},
  progressText: {fontSize: 13, fontWeight: '700', color: COLORS.purple},
  amountRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 8},
  raisedText: {fontSize: 13, fontWeight: '700', color: COLORS.text},
  targetText: {fontSize: 13, color: COLORS.textSecondary},
  typesGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 12},
  typeCard: {
    width: '47%', backgroundColor: COLORS.card, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 2, borderColor: COLORS.border,
  },
  typeCardActive: {borderColor: COLORS.purple, backgroundColor: COLORS.purpleLight},
  typeIconWrap: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.purpleLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  typeIconWrapActive: {backgroundColor: COLORS.purple},
  typeLabel: {fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center'},
  typeLabelActive: {color: COLORS.purple},
  typeDesc: {fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4},
  inputGroup: {marginBottom: 16},
  label: {fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8},
  input: {
    backgroundColor: COLORS.background, borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 15, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border,
  },
  durationRow: {flexDirection: 'row', gap: 10},
  durationBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: COLORS.background,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  durationBtnActive: {backgroundColor: COLORS.purpleLight, borderColor: COLORS.purple, borderWidth: 2},
  durationText: {fontSize: 15, fontWeight: '600', color: COLORS.textSecondary},
  durationTextActive: {color: COLORS.purple, fontWeight: '700'},
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 32,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.purple, paddingVertical: 16, borderRadius: 14,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {fontSize: 16, fontWeight: '800', color: COLORS.white},
});
