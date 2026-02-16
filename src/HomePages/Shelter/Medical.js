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
import { addMedicalRecordApi, fetchAllMedicalRecords, getPets } from '../../apiServices';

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

const TABS = ['Vaccinations', 'Treatments', 'Sterilization'];

const VACCINATIONS = [
  {id: '1', pet: 'Bruno', vaccine: 'Rabies', dueDate: 'Today', status: 'Due'},
  {id: '2', pet: 'Luna', vaccine: 'DHPP', dueDate: 'Tomorrow', status: 'Due'},
  {id: '3', pet: 'Max', vaccine: 'Rabies', dueDate: 'In 3 days', status: 'Upcoming'},
  {id: '4', pet: 'Rocky', vaccine: 'Bordetella', dueDate: 'Dec 25', status: 'Upcoming'},
  {id: '5', pet: 'Bella', vaccine: 'Rabies', dueDate: 'Dec 15', status: 'Completed'},
];

// Vaccination Drive Data
const VACCINATION_DRIVE = {
  id: 'drive_1',
  title: 'Annual Vaccination Drive',
  description: 'Comprehensive vaccination drive for all shelter pets',
  date: 'December 28, 2024',
  location: 'Main Shelter Campus',
  targetPets: 25,
  vaccinatedPets: 18,
  status: 'In Progress',
  vaccines: ['Rabies', 'DHPP', 'Bordetella', 'FVRCP'],
  coordinator: 'Dr. Sarah Johnson',
  contact: '+91 98765 43210',
};

const TREATMENTS = [
  {id: '1', pet: 'Bruno', treatment: 'Wound Dressing', nextVisit: 'Today 2 PM', status: 'Ongoing'},
  {id: '2', pet: 'Unknown (Rescue #45)', treatment: 'Fracture Care', nextVisit: 'Today 4 PM', status: 'Ongoing'},
  {id: '3', pet: 'Max', treatment: 'Skin Infection', nextVisit: 'Tomorrow', status: 'Ongoing'},
  {id: '4', pet: 'Luna', treatment: 'Deworming', nextVisit: 'Completed', status: 'Completed'},
];

const STERILIZATION = [
  {id: '1', pet: 'Rocky', scheduledDate: 'Dec 22', status: 'Scheduled'},
  {id: '2', pet: 'Bella', scheduledDate: 'Dec 24', status: 'Scheduled'},
  {id: '3', pet: 'Charlie', scheduledDate: 'Dec 26', status: 'Scheduled'},
  {id: '4', pet: 'Luna', scheduledDate: 'Dec 10', status: 'Completed'},
];

function Header({onBack, title, onAddRequest}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={onAddRequest}>
        <Ionicons name="add" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function TabBar({activeTab, onTabChange}) {
  return (
    <View style={styles.tabBar}>
      {TABS.map(tab => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.tabActive]}
          onPress={() => onTabChange(tab)}>
          <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function StatusBadge({status}) {
  const colors = {
    Due: {bg: '#FFEBEE', text: '#C62828'},
    Upcoming: {bg: '#FFF3E0', text: '#EF6C00'},
    Ongoing: {bg: '#E3F2FD', text: '#1565C0'},
    Scheduled: {bg: '#F3E5F5', text: '#7B1FA2'},
    Completed: {bg: '#E8F5E9', text: '#2E7D32'},
  };
  const c = colors[status] || colors.Upcoming;
  return (
    <View style={[styles.statusBadge, {backgroundColor: c.bg}]}>
      <Text style={[styles.statusText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function MedicalCard({item}) {
  return (
    <View style={styles.itemCard}>
      <View style={styles.itemIconWrap}>
        <Ionicons 
          name="paw" 
          size={20} 
          color={COLORS.primary} 
        />
      </View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.pet?.name || 'Unknown Pet'}</Text>
        <Text style={styles.itemSubtitle}>{item.type}</Text>
        <Text style={styles.itemMeta}>Due: {new Date(item.dueDate).toLocaleDateString()}</Text>
      </View>
      <View style={styles.itemRight}>
        <StatusBadge status={item.status} />
        {item.status !== 'Completed' && (
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>Mark Done</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function Medical({onBack}) {
  const [activeTab, setActiveTab] = useState('Vaccinations');
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [requestType, setRequestType] = useState('Vaccination');
  const [requestStatus, setRequestStatus] = useState('Due');
  const [requestDetails, setRequestDetails] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isPetDropdownOpen, setIsPetDropdownOpen] = useState(false);
  const [pets, setPets] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [loadingPets, setLoadingPets] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPets();
    fetchMedicalRecords();
  }, []);

  const fetchMedicalRecords = async () => {
    setLoadingRecords(true);
    try {
      const records = await fetchAllMedicalRecords();
      setMedicalRecords(records);
    } catch (error) {
      console.error('Error fetching medical records:', error);
    } finally {
      setLoadingRecords(false);
    }
  };

  const fetchPets = async () => {
    setLoadingPets(true);
    try {
      const petList = await getPets();
      setPets(petList);
      if (petList && petList.length > 0 && !selectedPet) {
        setSelectedPet(petList[0]);
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
    } finally {
      setLoadingPets(false);
    }
  };

  const handleRequestSubmit = async () => {
    if (!selectedPet || !requestType || !requestDetails || !dueDate || !requestStatus) {
      Alert.alert('Error', 'Please fill in all fields and select a pet');
      return;
    }
    
    setSubmitting(true);
    try {
      // Ensure dueDate is in ISO format
      const isoDueDate = new Date(dueDate).toISOString();

      await addMedicalRecordApi({
        pet: selectedPet._id,
        type: requestType,
        dueDate: isoDueDate,
        status: requestStatus,
        description: requestDetails,
      });

      Alert.alert(
        'Medical Record Added',
        `A new ${requestType} record has been created for ${selectedPet.name}.`,
        [{text: 'OK', onPress: () => {
          setRequestModalVisible(false);
          setRequestDetails('');
          fetchMedicalRecords();
        }}]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to add medical record');
    } finally {
      setSubmitting(false);
    }
  };

  const renderContent = () => {
    if (loadingRecords) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading records...</Text>
        </View>
      );
    }

    const typeMap = {
      'Vaccinations': 'Vaccination',
      'Treatments': 'Treatment',
      'Sterilization': 'Sterilization'
    };

    const filteredRecords = medicalRecords.filter(r => r.type === typeMap[activeTab]);

    if (filteredRecords.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="medical-outline" size={60} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No {activeTab} records found.</Text>
        </View>
      );
    }

    return filteredRecords.map(item => <MedicalCard key={item._id} item={item} />);
  };

  const getStats = () => {
    const typeMap = {
      'Vaccinations': 'Vaccination',
      'Treatments': 'Treatment',
      'Sterilization': 'Sterilization'
    };
    
    const currentRecords = medicalRecords.filter(r => r.type === typeMap[activeTab]);
    
    const stats = {
      Due: currentRecords.filter(r => r.status === 'Due').length,
      Upcoming: currentRecords.filter(r => r.status === 'Upcoming').length,
      Completed: currentRecords.filter(r => r.status === 'Completed').length,
    };

    return stats;
  };

  const stats = getStats();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header 
        onBack={onBack} 
        title="Medical Tracker" 
        onAddRequest={() => setRequestModalVisible(true)}
      />
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <View style={styles.statsBar}>
        {Object.entries(stats).map(([key, value]) => (
          <View key={key} style={styles.statItem}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
          </View>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>

      {/* Request Modal */}
      {requestModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {transform: [{scale: requestModalVisible ? 1 : 0.9}]}]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Medical Emergency</Text>
              <TouchableOpacity onPress={() => setRequestModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              style={styles.modalBody} 
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              <Text style={styles.inputLabel}>Select Pet</Text>
              <View style={styles.dropdownContainer}>
                <TouchableOpacity 
                  style={styles.dropdownTrigger}
                  onPress={() => setIsPetDropdownOpen(!isPetDropdownOpen)}
                >
                  <Text style={styles.dropdownTriggerText}>
                    {selectedPet ? selectedPet.name : 'Select a pet'}
                  </Text>
                  <Ionicons 
                    name={isPetDropdownOpen ? "chevron-up" : "chevron-down"} 
                    size={20} 
                    color={COLORS.textSecondary} 
                  />
                </TouchableOpacity>

                {isPetDropdownOpen && (
                  <View style={styles.dropdownList}>
                    <ScrollView nestedScrollEnabled={true}>
                      {loadingPets ? (
                        <ActivityIndicator size="small" color={COLORS.primary} style={{ padding: 10 }} />
                      ) : (
                        pets.map(pet => (
                          <TouchableOpacity
                            key={pet._id}
                            style={[
                              styles.dropdownItem, 
                              selectedPet?._id === pet._id && styles.dropdownItemSelected
                            ]}
                            onPress={() => {
                              setSelectedPet(pet);
                              setIsPetDropdownOpen(false);
                            }}
                          >
                            <Text style={[
                              styles.dropdownItemText, 
                              selectedPet?._id === pet._id && styles.dropdownItemTextSelected
                            ]}>
                              {pet.name}
                            </Text>
                            {selectedPet?._id === pet._id && (
                              <Ionicons name="checkmark" size={18} color={COLORS.white} />
                            )}
                          </TouchableOpacity>
                        ))
                      )}
                    </ScrollView>
                  </View>
                )}
              </View>

              <Text style={styles.inputLabel}>Request Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
                {['Vaccination', 'Treatment', 'Sterilization'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.typeOption, requestType === type && styles.typeOptionSelectedSecondary]}
                    onPress={() => setRequestType(type)}
                  >
                    <Text style={[styles.typeOptionText, requestType === type && styles.typeOptionTextSelected]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Status</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
                {['Due', 'Upcoming', 'Completed'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[styles.typeOption, requestStatus === status && styles.typeOptionSelectedAccent]}
                    onPress={() => setRequestStatus(status)}
                  >
                    <Text style={[styles.typeOptionText, requestStatus === status && styles.typeOptionTextSelected]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Due Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="2026-02-13"
                value={dueDate}
                onChangeText={setDueDate}
              />
              
              <Text style={styles.inputLabel}>Request Details</Text>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={4}
                placeholder="Please describe your request for admin approval..."
                value={requestDetails}
                onChangeText={setRequestDetails}
              />
            </ScrollView>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnSecondary]} 
                onPress={() => setRequestModalVisible(false)}
              >
                <Text style={styles.modalBtnTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnPrimary]} 
                onPress={handleRequestSubmit}
              >
                <Text style={styles.modalBtnTextPrimary}>Send to Admin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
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
    padding: 16,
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
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  addBtn: {
    padding: 8,
  },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.white,
  },

  statsBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  itemIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  itemSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  itemMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Vaccination Drive Styles
  driveCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  driveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  driveHeaderLeft: {
    flex: 1,
    marginRight: 12,
  },
  driveTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  driveDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  driveStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  driveStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  driveProgress: {
    marginBottom: 16,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '800',
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  driveDetails: {
    marginBottom: 16,
  },
  driveDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  driveDetailText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  driveVaccines: {
    marginBottom: 16,
  },
  vaccinesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  vaccineTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vaccineTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  vaccineTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  driveActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  driveActionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },

  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalBody: {
    paddingHorizontal: 20,
    zIndex: 1,
  },
  dropdownContainer: {
    position: 'relative',
    zIndex: 1000, // Highest priority for the dropdown
    marginBottom: 16,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dropdownTriggerText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
    maxHeight: 200,
    zIndex: 2000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dropdownItemSelected: {
    backgroundColor: COLORS.primary,
  },
  dropdownItemText: {
    fontSize: 14,
    color: COLORS.text,
  },
  dropdownItemTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 12,
    color: COLORS.textMuted,
    fontSize: 16,
    fontWeight: '600',
  },
  typeSelector: {
    marginBottom: 16,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  typeOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  typeOptionSelectedSecondary: {
    backgroundColor: COLORS.secondary,
  },
  typeOptionSelectedAccent: {
    backgroundColor: COLORS.accent,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeOptionTextSelected: {
    color: COLORS.white,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnSecondary: {
    backgroundColor: COLORS.background,
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalBtnTextSecondary: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalBtnTextPrimary: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },

  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  typeSelector: {
    marginBottom: 16,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  typeOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeOptionTextSelected: {
    color: COLORS.white,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnSecondary: {
    backgroundColor: COLORS.background,
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalBtnTextSecondary: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalBtnTextPrimary: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
