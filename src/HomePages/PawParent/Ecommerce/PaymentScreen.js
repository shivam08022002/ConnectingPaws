import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart } from '../../../redux/slices/cartSlice';
import { placeOrder } from '../../../redux/slices/orderSlice';

const COLORS = {
  primary: '#799378',
  secondary: '#E1E5E0',
  text: '#333',
  textLight: '#666',
  white: '#FFFFFF',
  background: '#F8F9F8',
};

const PaymentScreen = ({ onBack, onSuccess }) => {
  const dispatch = useDispatch();
  const { items, totalAmount } = useSelector((state) => state.cart);
  const { addresses, selectedAddressId } = useSelector((state) => state.address);
  const [selectedMethod, setSelectedMethod] = useState('UPI');

  const selectedAddress = addresses.find(addr => addr.id === selectedAddressId);

  const paymentMethods = [
    { id: 'UPI', name: 'UPI (PhonePe, Google Pay)', icon: 'phone-portrait-outline' },
    { id: 'Card', name: 'Credit / Debit Card', icon: 'card-outline' },
    { id: 'NetBanking', name: 'Net Banking', icon: 'globe-outline' },
    { id: 'COD', name: 'Cash on Delivery', icon: 'cash-outline' },
  ];

  const handlePayment = () => {
    // Simulate payment success
    const orderData = {
      items,
      totalAmount,
      address: selectedAddress,
      paymentMethod: selectedMethod,
    };
    
    dispatch(placeOrder(orderData));
    dispatch(clearCart());
    onSuccess();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Items</Text>
              <Text style={styles.summaryValue}>{items.length}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Charges</Text>
              <Text style={[styles.summaryValue, { color: COLORS.primary }]}>FREE</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Amount Payable</Text>
              <Text style={styles.totalValue}>₹{Number(totalAmount).toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          {paymentMethods.map(method => (
            <TouchableOpacity 
              key={method.id}
              style={[
                styles.methodCard,
                selectedMethod === method.id && styles.selectedMethod
              ]}
              onPress={() => setSelectedMethod(method.id)}
            >
              <View style={styles.methodIconWrap}>
                <Ionicons 
                  name={method.icon} 
                  size={24} 
                  color={selectedMethod === method.id ? COLORS.primary : COLORS.textLight} 
                />
              </View>
              <Text style={[
                styles.methodName,
                selectedMethod === method.id && styles.selectedMethodText
              ]}>{method.name}</Text>
              <View style={[
                styles.radio,
                selectedMethod === method.id && styles.radioSelected
              ]}>
                {selectedMethod === method.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivering to</Text>
          <View style={styles.addressSummary}>
            <Text style={styles.addressType}>{selectedAddress?.type}</Text>
            <Text style={styles.addressText}>{selectedAddress?.street}</Text>
            <Text style={styles.addressText}>{selectedAddress?.city}, {selectedAddress?.state}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.payBtn} onPress={handlePayment}>
          <Text style={styles.payBtnText}>Pay ₹{Number(totalAmount).toFixed(2)}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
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
    borderBottomColor: '#EEE',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    color: COLORS.textLight,
  },
  summaryValue: {
    fontWeight: '600',
    color: COLORS.text,
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedMethod: {
    borderColor: COLORS.primary,
    backgroundColor: '#F1F5F1',
  },
  methodIconWrap: {
    width: 40,
  },
  methodName: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  selectedMethodText: {
    fontWeight: '600',
    color: COLORS.primary,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#DDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  addressSummary: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
  },
  addressType: {
    fontWeight: '700',
    marginBottom: 4,
    color: COLORS.primary,
  },
  addressText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  footer: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  payBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  payBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default PaymentScreen;
