import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createTemporaryCare } from '../../../apiServices';

function isBlank(v) {
  return !v || String(v).trim().length === 0;
}

export default function AdoptionSection({ styles, COLORS }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    petName: '',
    breed: '',
    foods: '',
    vaccinations: '',
    allergies: '',
    availableFrom: '',
    availableTo: '',
    notes: '',
    photo: null,
  });

  const canSubmit = useMemo(() => {
    return (
      !isBlank(form.petName) &&
      !isBlank(form.breed) &&
      !isBlank(form.foods) &&
      !isBlank(form.vaccinations) &&
      !isBlank(form.availableFrom) &&
      !isBlank(form.availableTo) &&
      !!form.photo?.uri
    );
  }, [form]);

  const pickPhoto = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    const asset = res?.assets?.[0];
    if (asset?.uri) {
      setForm(prev => ({ ...prev, photo: asset }));
    }
  };

  const submit = async () => {
    if (!canSubmit) {
      Alert.alert('Missing info', 'Please fill the required details and upload a photo.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createTemporaryCare({
        name: form.petName,
        breed: form.breed,
        foods: form.foods,
        vaccinations: form.vaccinations,
        allergies: form.allergies,
        availableFrom: form.availableFrom,
        availableTo: form.availableTo,
        notes: form.notes,
        image: form.photo,
      });

      // Since apiRequest throws on !res.ok, if we reach here, it's a success
      Alert.alert('Success', res.message || 'Your adoption request has been sent for approval.');
      setForm({
        petName: '',
        breed: '',
        foods: '',
        vaccinations: '',
        allergies: '',
        availableFrom: '',
        availableTo: '',
        notes: '',
        photo: null,
      });
    } catch (error) {
      Alert.alert('Error', error.message || 'An error occurred while submitting the request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.formHeader}>
        <View style={{ width: 24 }} />
        <Text style={styles.formTitle}>Adoption Request</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.formLabel}>Pet Name</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Pet name"
        value={form.petName}
        onChangeText={t => setForm(p => ({ ...p, petName: t }))}
      />

      <Text style={styles.formLabel}>Breed</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Breed"
        value={form.breed}
        onChangeText={t => setForm(p => ({ ...p, breed: t }))}
      />

      <Text style={styles.formLabel}>Foods</Text>
      <TextInput
        style={styles.textInput}
        placeholder="What food does your pet eat?"
        value={form.foods}
        onChangeText={t => setForm(p => ({ ...p, foods: t }))}
      />

      <Text style={styles.formLabel}>Vaccinations</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Vaccinations done / due"
        value={form.vaccinations}
        onChangeText={t => setForm(p => ({ ...p, vaccinations: t }))}
      />

      <Text style={styles.formLabel}>Any Allergy (optional)</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Allergies (if any)"
        value={form.allergies}
        onChangeText={t => setForm(p => ({ ...p, allergies: t }))}
      />

      <Text style={styles.formLabel}>Available From</Text>
      <TextInput
        style={styles.textInput}
        placeholder="YYYY-MM-DD"
        value={form.availableFrom}
        onChangeText={t => setForm(p => ({ ...p, availableFrom: t }))}
      />

      <Text style={styles.formLabel}>Available To</Text>
      <TextInput
        style={styles.textInput}
        placeholder="YYYY-MM-DD"
        value={form.availableTo}
        onChangeText={t => setForm(p => ({ ...p, availableTo: t }))}
      />

      <Text style={styles.formLabel}>Any Specific Notes (optional)</Text>
      <TextInput
        style={[styles.textInput, { minHeight: 90 }]}
        placeholder="Temperament, routine, special care needs, etc."
        multiline
        value={form.notes}
        onChangeText={t => setForm(p => ({ ...p, notes: t }))}
      />

      <TouchableOpacity style={styles.uploadButton} onPress={pickPhoto}>
        <Ionicons name="camera" size={22} color={COLORS.primary} />
        <Text style={styles.uploadButtonText}>{form.photo?.uri ? 'Change Photo' : 'Upload Photo'}</Text>
      </TouchableOpacity>

      {form.photo?.uri ? (
        <View style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden' }}>
          <Image source={{ uri: form.photo.uri }} style={{ width: '100%', height: 180 }} />
        </View>
      ) : null}

      <TouchableOpacity 
        style={[styles.submitButton, (isSubmitting || !canSubmit) && { opacity: 0.7 }]} 
        onPress={submit} 
        disabled={isSubmitting || !canSubmit}>
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Request Admin Approval</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
