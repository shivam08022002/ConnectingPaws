import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Ionicons from 'react-native-vector-icons/Ionicons';

function generateNearbyEntities({ latitude, longitude }) {
  const mk = (id, name, type, icon, color, maxOffset = 0.03) => {
    const dLat = (Math.random() * 2 - 1) * maxOffset;
    const dLng = (Math.random() * 2 - 1) * maxOffset;
    const phone = `+91 9${Math.floor(1000_000_000 + Math.random() * 9000_000_000)}`;

    return {
      id,
      name,
      type,
      icon,
      color,
      latitude: latitude + dLat,
      longitude: longitude + dLng,
      phone,
      address: `${type} (demo)`,
    };
  };

  const shelters = [
    mk('shelter-1', 'City Paws Shelter', 'Shelter', 'paw', '#2F7D4A'),
    mk('shelter-2', 'Hope & Tails Rescue', 'Shelter', 'paw', '#2F7D4A'),
    mk('shelter-3', 'Street Angels Care', 'Shelter', 'paw', '#2F7D4A'),
  ];

  const ngos = [
    mk('ngo-1', 'Paws NGO', 'NGO', 'people', '#1976D2'),
    mk('ngo-2', 'Rescue Friends NGO', 'NGO', 'people', '#1976D2'),
  ];

  const medical = [
    mk('medical-1', 'PetCare Clinic', 'Medical', 'medkit', '#E57373'),
    mk('medical-2', '24x7 Vet Hospital', 'Medical', 'medkit', '#E57373'),
  ];

  return [...shelters, ...ngos, ...medical];
}

export default function SheltersSection({
  styles,
  COLORS,
  DEFAULT_MAP_REGION,
  generateNearbyShelters,
}) {
  const mapRef = useRef(null);

  const [region, setRegion] = useState(DEFAULT_MAP_REGION);
  const [mapType, setMapType] = useState('standard');

  const [searchText, setSearchText] = useState('');

  const [entities, setEntities] = useState(() => {
    const base = generateNearbyShelters({
      latitude: DEFAULT_MAP_REGION.latitude,
      longitude: DEFAULT_MAP_REGION.longitude,
    }).map(s => ({
      ...s,
      type: 'Shelter',
      icon: 'paw',
      color: '#2F7D4A',
    }));

    const extras = generateNearbyEntities({
      latitude: DEFAULT_MAP_REGION.latitude,
      longitude: DEFAULT_MAP_REGION.longitude,
    }).filter(e => e.type !== 'Shelter');

    return [...base, ...extras];
  });

  const [selected, setSelected] = useState(() => {
    const base = generateNearbyShelters({
      latitude: DEFAULT_MAP_REGION.latitude,
      longitude: DEFAULT_MAP_REGION.longitude,
    }).map(s => ({
      ...s,
      type: 'Shelter',
      icon: 'paw',
      color: '#2F7D4A',
    }));
    return base[0];
  });

  const zoomBy = factor => {
    setRegion(prev => {
      const next = {
        ...prev,
        latitudeDelta: Math.max(0.005, prev.latitudeDelta * factor),
        longitudeDelta: Math.max(0.005, prev.longitudeDelta * factor),
      };
      mapRef.current?.animateToRegion(next, 200);
      return next;
    });
  };

  const recenterToCurrentLocation = () => {
    if (!navigator?.geolocation?.getCurrentPosition) return;

    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        const next = {
          latitude,
          longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };
        setRegion(next);
        mapRef.current?.animateToRegion(next, 300);

        const shelters = generateNearbyShelters({ latitude, longitude }).map(s => ({
          ...s,
          type: 'Shelter',
          icon: 'paw',
          color: '#2F7D4A',
        }));
        const extras = generateNearbyEntities({ latitude, longitude }).filter(e => e.type !== 'Shelter');

        const nextEntities = [...shelters, ...extras];
        setEntities(nextEntities);
        setSelected(nextEntities[0]);
      },
      () => {
        // Keep DEFAULT_MAP_REGION
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  };

  const cycleMapType = () => {
    setMapType(prev => {
      if (prev === 'standard') return 'satellite';
      if (prev === 'satellite') return 'hybrid';
      return 'standard';
    });
  };

  const openDirectionsToSelected = async () => {
    if (!selected?.latitude || !selected?.longitude) return;

    const lat = selected.latitude;
    const lng = selected.longitude;
    const label = encodeURIComponent(selected.name || selected.type || 'Destination');

    const url =
      Platform.OS === 'ios'
        ? `maps://?daddr=${lat},${lng}&q=${label}`
        : `google.navigation:q=${lat},${lng}`;

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        const fallback = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
        await Linking.openURL(fallback);
        return;
      }
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert('Error', 'Unable to open directions on this device.');
    }
  };

  useEffect(() => {
    const shelters = generateNearbyShelters({
      latitude: region.latitude,
      longitude: region.longitude,
    }).map(s => ({
      ...s,
      type: 'Shelter',
      icon: 'paw',
      color: '#2F7D4A',
    }));

    const extras = generateNearbyEntities({
      latitude: region.latitude,
      longitude: region.longitude,
    }).filter(e => e.type !== 'Shelter');

    const next = [...shelters, ...extras];
    setEntities(next);
    setSelected(next[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredEntities = entities.filter(e => {
    const q = searchText.trim().toLowerCase();
    if (!q) return true;
    return `${e?.name || ''} ${e?.type || ''}`.toLowerCase().includes(q);
  });

  const focusFirstMatch = () => {
    const q = searchText.trim();
    if (!q) return;
    const first = filteredEntities[0];
    if (!first?.latitude || !first?.longitude) return;
    const next = {
      latitude: first.latitude,
      longitude: first.longitude,
      latitudeDelta: Math.min(0.06, region.latitudeDelta),
      longitudeDelta: Math.min(0.06, region.longitudeDelta),
    };
    setSelected(first);
    setRegion(next);
    mapRef.current?.animateToRegion(next, 250);
  };

  return (
    <View style={styles.screenContent}>
      <View style={styles.mapSearchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search shelters, NGOs, clinics..."
          placeholderTextColor={COLORS.textMuted}
          returnKeyType="search"
          onSubmitEditing={focusFirstMatch}
          style={styles.mapSearchInput}
        />
        <TouchableOpacity
          onPress={() => {
            // Voice input functionality
            Alert.alert('Voice Search', 'Voice search feature coming soon!');
          }}
          style={styles.mapSearchVoiceBtn}>
          <Ionicons name="mic" size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>
        {!!searchText && (
          <TouchableOpacity
            onPress={() => {
              setSearchText('');
            }}
            style={styles.mapSearchClearBtn}>
            <Ionicons name="close" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <MapView
        ref={mapRef}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={styles.map}
        region={region}
        mapType={mapType}
        showsUserLocation
        showsMyLocationButton
        showsCompass
        toolbarEnabled
        zoomControlEnabled
        pitchEnabled
        rotateEnabled
        onRegionChangeComplete={setRegion}>
        {filteredEntities.map(entity => (
          <Marker
            key={entity.id}
            coordinate={{ latitude: entity.latitude, longitude: entity.longitude }}
            title={entity.name}
            description={entity.type}
            onPress={() => setSelected(entity)}>
            <View style={styles.mapPinShadow} />
            <View
              style={[
                styles.mapPin,
                { backgroundColor: entity.color || styles.mapPin?.backgroundColor },
                selected?.id === entity.id && styles.mapPinSelected,
              ]}>
              <View style={styles.mapPinInner}>
                <Ionicons name={entity.icon || 'paw'} size={16} color={COLORS.white} />
              </View>
              <View
                style={[
                  styles.mapPinTail,
                  { backgroundColor: entity.color || styles.mapPin?.backgroundColor },
                ]}
              />
            </View>
          </Marker>
        ))}
      </MapView>

      <View style={styles.mapControls}>
        <TouchableOpacity style={styles.mapControlBtn} onPress={() => zoomBy(0.5)}>
          <Ionicons name="add" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlBtn} onPress={() => zoomBy(2)}>
          <Ionicons name="remove" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlBtn} onPress={recenterToCurrentLocation}>
          <Ionicons name="locate" size={18} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlBtn} onPress={cycleMapType}>
          <Ionicons name="layers" size={18} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlBtn} onPress={openDirectionsToSelected}>
          <Ionicons name="navigate" size={18} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.shelterInfoCard}>
        <Text style={styles.shelterName}>
          {selected?.name} {selected?.type ? `(${selected.type})` : ''}
        </Text>
        <View style={styles.contactRow}>
          <Ionicons name="call" size={16} color={COLORS.primary} />
          <Text style={styles.contactText}>{selected?.phone || 'N/A'}</Text>
        </View>
        <View style={styles.contactRow}>
          <Ionicons name="location" size={16} color={COLORS.primary} />
          <Text style={styles.contactText}>{selected?.address || 'N/A'}</Text>
        </View>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => Alert.alert('Contact', `Contacting ${selected?.name || 'selected'}...`)}>
          <Ionicons name="call" size={18} color={COLORS.white} />
          <Text style={styles.buttonText}>
            {selected?.type === 'Medical'
              ? 'Contact Clinic'
              : selected?.type === 'NGO'
              ? 'Contact NGO'
              : 'Contact Shelter'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
