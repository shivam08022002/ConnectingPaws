import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createSponsorRequestApi } from '../../apiServices';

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

export default function SupportUsScreen({onBack}) {
  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [thankYou, setThankYou] = useState('');
  const [showAccountDetails, setShowAccountDetails] = useState(false);

  const handleSubmit = async () => {
    const value = parseInt(amount, 10);
    if (!value || value <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }
    setSubmitting(true);
    try {
      await createSponsorRequestApi({amount: value, message});
      setThankYou(`Thank you for donating ₹${value}. Your support helps fund rescues, medical care and daily meals for dogs in need.`);
      Alert.alert('Success', 'Thank you for your support');
      setAmount('');
      setMessage('');
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support Us</Text>
        <View style={{width: 24}} />
      </View>
      <Modal
        visible={showAccountDetails}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAccountDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Account Details</Text>
              <TouchableOpacity onPress={() => setShowAccountDetails(false)}>
                <Ionicons name="close" size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalLabel}>Account Name</Text>
              <Text style={styles.modalValue}>PawConnect Welfare Trust</Text>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalLabel}>Bank</Text>
              <Text style={styles.modalValue}>HDFC Bank</Text>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalLabel}>Account Number</Text>
              <Text style={styles.modalValue}>1234 5678 9012</Text>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalLabel}>IFSC</Text>
              <Text style={styles.modalValue}>HDFC0001234</Text>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalLabel}>UPI ID</Text>
              <Text style={styles.modalValue}>pawconnect@upi</Text>
            </View>
          </View>
        </View>
      </Modal>
      <View style={styles.heroCard}>
        <View style={styles.heroIconWrap}>
          <Ionicons name="heart" size={22} color={COLORS.primary} />
        </View>
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroTitle}>Every contribution counts</Text>
          <Text style={styles.heroText}>
            Your donation helps us rescue more dogs, provide medical care and arrange daily meals at shelters.
          </Text>
          {thankYou ? (
            <Text style={styles.heroThankYou}>{thankYou}</Text>
          ) : null}
        </View>
      </View>
      <ScrollView
        style={styles.formScroll}
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.accountRow}>
          <Text style={styles.accountHint}>Prefer direct bank transfer?</Text>
          <TouchableOpacity
            style={styles.accountButton}
            onPress={() => setShowAccountDetails(true)}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.accountButtonText}>Account Details</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>Amount (₹)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter amount"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
        <Text style={styles.label}>Message</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="Share a note with your support"
          multiline
          value={message}
          onChangeText={setMessage}
        />
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitText}>Donate Now</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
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
  formScroll: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  accountHint: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  accountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  accountButtonText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  heroCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    padding: 14,
    flexDirection: 'row',
  },
  heroIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 4,
  },
  heroText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  heroThankYou: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: COLORS.card,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalRow: {
    marginTop: 8,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalValue: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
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
