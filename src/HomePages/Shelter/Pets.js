import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getPets } from '../../apiServices';

const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
  accent: '#FF8A65',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
  success: '#81C784',
};

function Header({onBack, onAdd}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>All Pets</Text>
      <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
        <Ionicons name="add" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function PetCard({item}) {
  const imageUrl = item.photo ? `http://localhost:8000/${item.photo}` : null;

  return (
    <View style={styles.petCard}>
      <View style={styles.petImageContainer}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.petImage} />
        ) : (
          <View style={styles.petPlaceholder}>
            <Ionicons name="paw" size={30} color={COLORS.textMuted} />
          </View>
        )}
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.petInfo}>
        <View style={styles.petHeader}>
          <Text style={styles.petName}>{item.name}</Text>
          <Ionicons 
            name={item.gender === 'Male' ? 'male' : 'female'} 
            size={16} 
            color={item.gender === 'Male' ? COLORS.secondary : COLORS.accent} 
          />
        </View>
        <Text style={styles.petBreed}>{item.breed || 'Unknown Breed'}</Text>
        <View style={styles.petMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{item.age || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="resize-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{item.size}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function Pets({onBack, onAddPet}) {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    setLoading(true);
    try {
      const data = await getPets();
      setPets(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch pets');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} onAdd={onAddPet} />
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item._id}
          renderItem={({item}) => <PetCard item={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="paw-outline" size={60} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No pets found in the shelter.</Text>
              <TouchableOpacity style={styles.emptyAddBtn} onPress={onAddPet}>
                <Text style={styles.emptyAddBtnText}>Add Your First Pet</Text>
              </TouchableOpacity>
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
    fontWeight: '700',
    color: COLORS.text,
  },
  backBtn: {
    padding: 4,
  },
  addBtn: {
    padding: 4,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  petCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  petImageContainer: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.primaryLight,
  },
  petImage: {
    width: '100%',
    height: '100%',
  },
  petPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(74, 124, 89, 0.8)',
    paddingVertical: 4,
    alignItems: 'center',
  },
  statusText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  petInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  petHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  petName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  petBreed: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  petMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyAddBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyAddBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});
