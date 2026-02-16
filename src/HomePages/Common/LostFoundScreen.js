import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BASE_URL } from '../../api';
import {
    createLostFoundRequestApi,
    getLostFoundRequestsApi,
} from '../../apiServices';

const COLORS = {
  primary: '#2E7D32',
  primaryLight: '#E8F5E9',
  secondary: '#1976D2',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  danger: '#E57373',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

function formatDate(value) {
  if (!value) return '';
  try {
    const d = new Date(value);
    return d.toISOString().split('T')[0];
  } catch {
    return value;
  }
}

function normalizePhotoUrl(photo) {
  if (!photo) return null;
  if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
  return `${BASE_URL}/${photo}`;
}

export default function LostFoundScreen({onBack}) {
  const [view, setView] = useState('list');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    type: 'Lost',
    petName: '',
    description: '',
    location: '',
    photo: null,
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await getLostFoundRequestsApi();
      setRequests(res || []);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async () => {
    const res = await launchImageLibrary({mediaType: 'photo', quality: 0.8});
    const asset = res?.assets?.[0];
    if (asset?.uri) {
      setForm(prev => ({...prev, photo: asset}));
    }
  };

  const handleSubmit = async () => {
    if (!form.type || !form.petName || !form.description || !form.location) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createLostFoundRequestApi(form);
      Alert.alert('Success', 'Request submitted successfully');
      setForm({
        type: 'Lost',
        petName: '',
        description: '',
        location: '',
        photo: null,
      });
      setView('list');
      fetchRequests();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const renderItem = ({item}) => {
    const photoUrl = normalizePhotoUrl(item.photo);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>{item.type}</Text>
          </View>
          <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
        </View>
        <Text style={styles.petName}>{item.petName}</Text>
        <Text style={styles.description}>{item.description}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.metaText}>{item.location}</Text>
        </View>
        {item.createdBy?.name ? (
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{item.createdBy.name}</Text>
          </View>
        ) : null}
        {photoUrl ? (
          <Image source={{uri: photoUrl}} style={styles.photo} />
        ) : null}
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
    );
  };

  if (view === 'form') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setView('list')}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Lost&Found Request</Text>
          <View style={{width: 24}} />
        </View>
        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formContent}
          showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>Type</Text>
          <View style={styles.toggleRow}>
            {['Lost', 'Found'].map(option => {
              const active = form.type === option;
              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.toggleButton,
                    active && styles.toggleButtonActive,
                  ]}
                  onPress={() => setForm(prev => ({...prev, type: option}))}>
                  <Text
                    style={[
                      styles.toggleText,
                      active && styles.toggleTextActive,
                    ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.label}>Pet Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter pet name"
            value={form.petName}
            onChangeText={text => setForm(prev => ({...prev, petName: text}))}
          />
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="Describe the situation"
            multiline
            value={form.description}
            onChangeText={text =>
              setForm(prev => ({...prev, description: text}))
            }
          />
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Where did it happen?"
            value={form.location}
            onChangeText={text => setForm(prev => ({...prev, location: text}))}
          />
          <TouchableOpacity style={styles.uploadButton} onPress={pickPhoto}>
            <Ionicons name="camera" size={20} color={COLORS.primary} />
            <Text style={styles.uploadText}>
              {form.photo ? 'Change Photo' : 'Upload Photo'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitText}>Submit Request</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lost&Found</Text>
        <View style={{width: 24}} />
      </View>
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Your Requests</Text>
        <TouchableOpacity
          style={styles.newButton}
          onPress={() => setView('form')}>
          <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.newButtonText}>Raise New</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={requests}
          keyExtractor={item => item._id || item.id}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No requests yet</Text>
            </View>
          }
        />
      )}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
  },
  newButtonText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  petName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 4,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  metaText: {
    marginLeft: 6,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  photo: {
    marginTop: 10,
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: COLORS.border,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: COLORS.secondaryLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    backgroundColor: COLORS.card,
    fontSize: 14,
    color: COLORS.text,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: COLORS.primary,
  },
  uploadButton: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: 10,
  },
  uploadText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  submitButton: {
    marginTop: 20,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
});

