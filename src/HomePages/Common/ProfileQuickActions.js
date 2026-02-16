import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function ProfileQuickActions({
  primaryColor = '#2E7D32',
  backgroundColor = '#F5F7F5',
  onLostFound,
  onSupport,
}) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[
          styles.button,
          {borderColor: primaryColor, backgroundColor},
        ]}
        onPress={onLostFound}>
        <Ionicons name="location-outline" size={18} color={primaryColor} />
        <Text style={[styles.label, {color: primaryColor}]}>Lost&Found</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.button,
          {borderColor: primaryColor, backgroundColor},
        ]}
        onPress={onSupport}>
        <Ionicons name="heart-outline" size={18} color={primaryColor} />
        <Text style={[styles.label, {color: primaryColor}]}>Support Us</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    marginHorizontal: 4,
  },
  label: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '700',
  },
});

