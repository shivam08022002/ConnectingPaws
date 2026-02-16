import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createReport, getMyReports } from '../../../apiServices';

export default function ReportSection({ styles, COLORS, reports: dummyReports }) {
  const [activeView, setActiveView] = useState('main');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myReports, setMyReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportForm, setReportForm] = useState({
    description: '',
    location: '',
    photo: null,
    lat: '28.6139', // Dummy for now as per screenshot
    lng: '77.2090', // Dummy for now as per screenshot
  });

  useEffect(() => {
    if (activeView === 'status') {
      fetchMyReports();
    }
  }, [activeView]);

  const fetchMyReports = async () => {
    setIsLoadingReports(true);
    try {
      const data = await getMyReports();
      setMyReports(data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      Alert.alert('Error', 'Failed to fetch report status');
    } finally {
      setIsLoadingReports(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch (e) {
      return dateString;
    }
  };

  const getStatusConfig = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'rescued' || s === 'approved') {
      return { bg: COLORS.primaryLight, text: COLORS.primary, label: 'Rescued' };
    }
    if (s === 'pending') {
      return { bg: COLORS.warningLight, text: COLORS.warning, label: 'Pending' };
    }
    // For anything else like "Under Investigation"
    return { bg: COLORS.secondaryLight, text: COLORS.secondary, label: status || 'Under Investigation' };
  };

  const pickPhoto = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    const asset = res?.assets?.[0];
    if (asset?.uri) {
      setReportForm(prev => ({ ...prev, photo: asset }));
    }
  };

  const handleReportSubmit = async () => {
    if (!reportForm.description || !reportForm.location) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createReport({
        description: reportForm.description,
        locationText: reportForm.location,
        lat: reportForm.lat,
        lng: reportForm.lng,
        image: reportForm.photo,
      });

      // Since apiRequest throws on !res.ok, if we reach here, it's a success
      Alert.alert('Success', res.message || 'Your report has been submitted!');
      setReportForm({ description: '', location: '', photo: null, lat: '28.6139', lng: '77.2090' });
      setActiveView('main');
    } catch (error) {
      Alert.alert('Error', error.message || 'An error occurred while submitting the report');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (activeView === 'form') {
    return (
      <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.formHeader}>
          <TouchableOpacity onPress={() => setActiveView('main')}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.formTitle}>Report Stray Dog</Text>
          <View style={{ width: 24 }} />
        </View>

        <Text style={styles.formLabel}>Description</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Describe the dog (color, size, behavior...)"
          multiline
          value={reportForm.description}
          onChangeText={text => setReportForm({ ...reportForm, description: text })}
        />

        <Text style={styles.formLabel}>Location</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Where did you see the dog?"
          value={reportForm.location}
          onChangeText={text => setReportForm({ ...reportForm, location: text })}
        />

        <TouchableOpacity
          style={styles.uploadButton}
          onPress={pickPhoto}>
          <Ionicons name="camera" size={22} color={COLORS.primary} />
          <Text style={styles.uploadButtonText}>{reportForm.photo ? 'Change Image' : 'Upload Image'}</Text>
        </TouchableOpacity>

        {reportForm.photo && (
            <View style={{ marginBottom: 15, borderRadius: 10, overflow: 'hidden' }}>
                <Image source={{ uri: reportForm.photo.uri }} style={{ width: '100%', height: 200 }} />
            </View>
        )}

        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => Alert.alert('Info', 'Location picker coming soon')}>
          <Ionicons name="location" size={22} color={COLORS.primary} />
          <Text style={styles.uploadButtonText}>Set Location on Map</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && { opacity: 0.7 }]} 
          onPress={handleReportSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
              <ActivityIndicator color="#fff" />
          ) : (
              <Text style={styles.submitButtonText}>Submit Report</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (activeView === 'status') {
    return (
      <View style={[styles.screenContent, { backgroundColor: '#F8F9FA' }]}>
        <View style={[styles.formHeader, { paddingHorizontal: 20, paddingTop: 20, marginBottom: 10 }]}>
          <TouchableOpacity 
            onPress={() => setActiveView('main')}
            style={{ padding: 8, marginLeft: -8 }}
          >
            <Ionicons name="arrow-back" size={26} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={[styles.formTitle, { fontSize: 22, fontWeight: '700' }]}>Report Status</Text>
          <View style={{ width: 40 }} />
        </View>

        {isLoadingReports ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={myReports}
            keyExtractor={item => item._id || item.id}
            contentContainerStyle={[styles.listContent, { paddingHorizontal: 20, paddingBottom: 30 }]}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 100 }}>
                <Ionicons name="document-text-outline" size={80} color={COLORS.textMuted} />
                <Text style={{ color: COLORS.textSecondary, marginTop: 16, fontSize: 16 }}>No reports found yet</Text>
              </View>
            }
            renderItem={({ item }) => {
              const statusConfig = getStatusConfig(item.status);
              return (
                <View style={[styles.reportCard, { 
                  backgroundColor: COLORS.white, 
                  borderRadius: 16, 
                  padding: 16, 
                  marginBottom: 16,
                  elevation: 3,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.08,
                  shadowRadius: 8
                }]}>
                  <View style={[styles.reportHeader, { marginBottom: 12 }]}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                        <Text style={{ color: COLORS.textMuted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' }}>Location</Text>
                        <Ionicons name="location-sharp" size={12} color={COLORS.primary} style={{ marginLeft: 4 }} />
                      </View>
                      <Text style={[styles.reportLocation, { fontSize: 16, color: COLORS.text }]}>{item.locationText || item.location}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        { 
                          backgroundColor: statusConfig.bg,
                          paddingHorizontal: 12,
                          paddingVertical: 6,
                          borderRadius: 8
                        },
                      ]}>
                      <Text
                        style={[
                          styles.statusText,
                          { color: statusConfig.text, fontWeight: '700', fontSize: 12 },
                        ]}>
                        {statusConfig.label}
                      </Text>
                    </View>
                  </View>

                  <View style={{ marginBottom: 12 }}>
                    <Text style={{ color: COLORS.textMuted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', marginBottom: 2 }}>Description</Text>
                    <Text style={[styles.reportDescription, { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 }]}>{item.description}</Text>
                  </View>

                  <View style={{ borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[styles.reportDate, { fontSize: 12, color: COLORS.textMuted }]}>
                      Reported on: {formatDate(item.createdAt || item.date)}
                    </Text>
                    <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    );
  }

  return (
    <ScrollView style={styles.screenContent} showsVerticalScrollIndicator={false}>
      <View style={styles.centeredContent}>
        <View style={styles.heroIconWrap}>
          <Ionicons name="paw" size={60} color={COLORS.primary} />
        </View>
        <Text style={styles.heroTitle}>Help a Stray Dog Today</Text>
        <Text style={styles.heroSubtitle}>
          Your report can save a life. Choose an option below:
        </Text>

        <TouchableOpacity style={styles.actionCard} onPress={() => setActiveView('form')}>
          <View style={[styles.actionIconWrap, { backgroundColor: COLORS.primaryLight }]}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Report a Stray Dog</Text>
            <Text style={styles.actionSubtitle}>Spotted a dog in need? Let us know</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => setActiveView('status')}>
          <View style={[styles.actionIconWrap, { backgroundColor: COLORS.secondaryLight }]}>
            <Ionicons name="list" size={28} color={COLORS.secondary} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Check Status</Text>
            <Text style={styles.actionSubtitle}>View status of your reported dogs</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
