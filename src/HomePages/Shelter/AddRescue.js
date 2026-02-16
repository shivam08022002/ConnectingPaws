import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    View
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createRescueRequestApi } from '../../apiServices';

const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
  accent: '#FF8A65',
  warning: '#FFB74D',
  danger: '#E57373',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const SEVERITY_OPTIONS = ['Critical', 'Moderate', 'Minor'];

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

export default function AddRescue({onBack}) {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Moderate');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTakePhoto = async () => {
    const result = await launchCamera({
      mediaType: 'photo',
      quality: 0.8,
    });
    if (result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0]);
    }
  };

  const handleSelectPhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
    });
    if (result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter the location');
      return;
    }

    setLoading(true);
    try {
      await createRescueRequestApi({
        location,
        description,
        severity,
        photo,
        reporterName,
        reporterPhone,
      });

      Alert.alert(
        'Rescue Request Created',
        'The rescue request has been submitted successfully. A volunteer will be assigned shortly.',
        [{text: 'OK', onPress: onBack}]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create rescue request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Add Rescue Request" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location Details</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location *</Text>
              <View style={styles.inputWithIcon}>
                <Ionicons name="location-outline" size={20} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter rescue location"
                  placeholderTextColor={COLORS.textMuted}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
            </View>
            <TouchableOpacity style={styles.mapBtn}>
              <Ionicons name="map-outline" size={18} color={COLORS.primary} />
              <Text style={styles.mapBtnText}>Pick from Map</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rescue Details</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the situation (injuries, behavior, etc.)"
                placeholderTextColor={COLORS.textMuted}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Severity Level</Text>
              <View style={styles.severityOptions}>
                {SEVERITY_OPTIONS.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.severityBtn,
                      severity === option && styles.severityBtnActive,
                      option === 'Critical' && severity === option && styles.severityCritical,
                      option === 'Moderate' && severity === option && styles.severityModerate,
                      option === 'Minor' && severity === option && styles.severityMinor,
                    ]}
                    onPress={() => setSeverity(option)}>
                    <Text
                      style={[
                        styles.severityText,
                        severity === option && styles.severityTextActive,
                      ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.photoContainer}>
              <TouchableOpacity style={styles.uploadBtn} onPress={() => {
                Alert.alert(
                  'Add Photo',
                  'Choose an option',
                  [
                    { text: 'Camera', onPress: handleTakePhoto },
                    { text: 'Gallery', onPress: handleSelectPhoto },
                    { text: 'Cancel', style: 'cancel' }
                  ]
                );
              }}>
                <Ionicons name="camera-outline" size={24} color={COLORS.primary} />
                <Text style={styles.uploadText}>
                  {photo ? 'Change Photo' : 'Add Photo'}
                </Text>
              </TouchableOpacity>
              {photo && (
                <View style={styles.selectedPhotoInfo}>
                  <Ionicons name="image" size={16} color={COLORS.primary} />
                  <Text style={styles.photoName} numberOfLines={1}>
                    {photo.fileName || 'Photo selected'}
                  </Text>
                  <TouchableOpacity onPress={() => setPhoto(null)}>
                    <Ionicons name="close-circle" size={20} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reporter Information (Optional)</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Reporter Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Name of person reporting"
                placeholderTextColor={COLORS.textMuted}
                value={reporterName}
                onChangeText={setReporterName}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="Contact number"
                placeholderTextColor={COLORS.textMuted}
                value={reporterPhone}
                onChangeText={setReporterPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="add-circle" size={20} color={COLORS.white} />
              <Text style={styles.submitText}>Create Rescue Request</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    paddingBottom: 100,
  },
  bottomSpacer: {
    height: 20,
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

  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },

  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  mapBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },

  severityOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  severityBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  severityBtnActive: {
    borderWidth: 2,
  },
  severityCritical: {
    backgroundColor: '#FFEBEE',
    borderColor: '#C62828',
  },
  severityModerate: {
    backgroundColor: '#FFF3E0',
    borderColor: '#EF6C00',
  },
  severityMinor: {
    backgroundColor: '#E8F5E9',
    borderColor: '#2E7D32',
  },
  severityText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  severityTextActive: {
    fontWeight: '700',
    color: COLORS.text,
  },

  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    backgroundColor: COLORS.background,
  },
  uploadText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  submitBtn: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  photoContainer: {
    gap: 12,
  },
  selectedPhotoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 8,
    gap: 8,
  },
  photoName: {
    flex: 1,
    fontSize: 14,
    color: COLORS.primary,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
  },
});
