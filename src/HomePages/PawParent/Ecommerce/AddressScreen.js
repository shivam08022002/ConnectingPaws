import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { addAddressApi, getAddresses } from '../../../apiServices';
import { addAddress, setAddresses, setSelectedAddress } from '../../../redux/slices/addressSlice';

const COLORS = {
  primary: '#799378',
  secondary: '#E1E5E0',
  text: '#333',
  textLight: '#666',
  white: '#FFFFFF',
  background: '#F8F9F8',
};

const AddressScreen = ({ onBack, onNext }) => {
  const dispatch = useDispatch();
  const { addresses, selectedAddressId } = useSelector((state) => state.address);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [newAddress, setNewAddress] = useState({
    type: 'Home',
    street: '',
    city: '',
    state: '',
    zip: '',
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const response = await getAddresses();
      // Handle array or { data: [] } response
      const addressData = Array.isArray(response) ? response : (response?.data || []);
      
      // Map API fields (zipCode) to slice fields (zip) if necessary
      const mappedAddresses = addressData.map(addr => ({
        ...addr,
        id: addr._id || addr.id,
        zip: addr.zipCode || addr.zip
      }));

      dispatch(setAddresses(mappedAddresses));
      if (mappedAddresses.length === 0) {
        setShowAddForm(true);
      }
    } catch (error) {
      console.log('Error fetching addresses:', error);
      // Fallback to empty if 404 or other errors
      dispatch(setAddresses([]));
      setShowAddForm(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.zip) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const apiData = {
        type: newAddress.type,
        street: newAddress.street,
        city: newAddress.city,
        state: newAddress.state,
        zipCode: newAddress.zip,
        isDefault: addresses.length === 0
      };

      const response = await addAddressApi(apiData);
      const savedAddress = {
        ...response,
        id: response._id || response.id,
        zip: response.zipCode || response.zip
      };

      dispatch(addAddress(savedAddress));
      setShowAddForm(false);
      setNewAddress({ type: 'Home', street: '', city: '', state: '', zip: '' });
      Alert.alert('Success', 'Address added successfully');
    } catch (error) {
      console.log('Error adding address:', error);
      Alert.alert('Error', error.message || 'Failed to save address');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderAddressItem = ({ item }) => (
    <TouchableOpacity 
      style={[
        styles.addressCard,
        selectedAddressId === item.id && styles.selectedCard
      ]}
      onPress={() => dispatch(setSelectedAddress(item.id))}
    >
      <View style={styles.addressHeader}>
        <Ionicons 
          name={item.type === 'Home' ? 'home' : 'business'} 
          size={20} 
          color={selectedAddressId === item.id ? COLORS.primary : COLORS.textLight} 
        />
        <Text style={[
          styles.addressType,
          selectedAddressId === item.id && { color: COLORS.primary }
        ]}>{item.type}</Text>
        {selectedAddressId === item.id && (
          <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
        )}
      </View>
      <Text style={styles.addressText}>{item.street}</Text>
      <Text style={styles.addressText}>{item.city}, {item.state} - {item.zip}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Address</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchAddresses} colors={[COLORS.primary]} />
        }
      >
        {isLoading && addresses.length === 0 && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={{ marginTop: 10, color: COLORS.textLight }}>Loading addresses...</Text>
          </View>
        )}

        {!showAddForm && !isLoading && (
          <>
            <FlatList
              data={addresses}
              renderItem={renderAddressItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
            <TouchableOpacity 
              style={styles.addNewBtn}
              onPress={() => setShowAddForm(true)}
            >
              <Ionicons name="add" size={24} color={COLORS.primary} />
              <Text style={styles.addNewText}>Add New Address</Text>
            </TouchableOpacity>
          </>
        )}

        {showAddForm && (
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Add New Address</Text>
            
            <View style={styles.typeRow}>
              {['Home', 'Office', 'Other'].map(type => (
                <TouchableOpacity 
                  key={type}
                  style={[styles.typeBtn, newAddress.type === type && styles.typeBtnActive]}
                  onPress={() => setNewAddress({...newAddress, type})}
                >
                  <Text style={[styles.typeBtnText, newAddress.type === type && styles.typeBtnTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput 
              style={styles.input}
              placeholder="Flat / House No. / Building"
              value={newAddress.street}
              onChangeText={(text) => setNewAddress({...newAddress, street: text})}
            />
            <TextInput 
              style={styles.input}
              placeholder="City"
              value={newAddress.city}
              onChangeText={(text) => setNewAddress({...newAddress, city: text})}
            />
            <View style={styles.row}>
              <TextInput 
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                placeholder="State"
                value={newAddress.state}
                onChangeText={(text) => setNewAddress({...newAddress, state: text})}
              />
              <TextInput 
                style={[styles.input, { flex: 1 }]}
                placeholder="Zip Code"
                keyboardType="numeric"
                value={newAddress.zip}
                onChangeText={(text) => setNewAddress({...newAddress, zip: text})}
              />
            </View>

            <TouchableOpacity 
              style={[styles.saveBtn, isSubmitting && { opacity: 0.7 }]} 
              onPress={handleAddAddress}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.saveBtnText}>Save Address</Text>
              )}
            </TouchableOpacity>
            {addresses.length > 0 && (
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddForm(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      {!showAddForm && addresses.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.nextBtn, !selectedAddressId && { opacity: 0.6 }]} 
            onPress={onNext}
            disabled={!selectedAddressId}
          >
            <Text style={styles.nextBtnText}>Deliver to this Address</Text>
          </TouchableOpacity>
        </View>
      )}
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
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: COLORS.primary,
    backgroundColor: '#F1F5F1',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressType: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
    flex: 1,
  },
  addressText: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  addNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    backgroundColor: COLORS.white,
  },
  addNewText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  formContainer: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    color: COLORS.text,
  },
  typeRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  typeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDD',
    marginRight: 10,
  },
  typeBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  typeBtnText: {
    color: COLORS.textLight,
  },
  typeBtnTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelBtnText: {
    color: COLORS.textLight,
  },
  footer: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  nextBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AddressScreen;
