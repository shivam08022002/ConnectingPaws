import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

function normalizeRole(role) {
  return String(role || '').toLowerCase();
}

function roleLabel(role) {
  const r = normalizeRole(role);
  if (r === 'pawparent') return 'Paw Parent';
  if (r === 'volunteer') return 'Volunteer';
  if (r === 'shelter') return 'Shelter';
  if (r === 'brand') return 'Brand';
  return 'User';
}

export default function WelcomeModal({ visible, role, userName, appName, onClose }) {
  const title = useMemo(() => {
    if (userName && userName.trim().length > 0) {
      return `Welcome ${userName}`;
    }
    return `Welcome ${roleLabel(role)}`;
  }, [role, userName]);

  const subtitle = useMemo(() => {
    const name = appName || 'Connecting Paws';
    return `${name} is ready to help you get started.`;
  }, [appName]);

  return (
    <Modal
      visible={!!visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalSubtitle}>{subtitle}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={styles.modalBtn}>
            <Text style={styles.modalBtnText}>Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1D1D1D',
    textAlign: 'center',
  },
  modalSubtitle: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.6)',
    textAlign: 'center',
  },
  modalBtn: {
    marginTop: 14,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#799378',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
});
