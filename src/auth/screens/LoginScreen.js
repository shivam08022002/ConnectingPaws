import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch } from 'react-redux';
import { apiPostJson, setAuthToken } from '../../api';
import { setUserData } from '../../redux/slices/userSlice';

const BRAND = '#799378';
const ACCENT = '#799378';

export default function LoginScreen({onGoToRegister, onLogin}) {
  const dispatch = useDispatch();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(() => {
    return identifier.trim().length > 0 && password.trim().length > 0;
  }, [identifier, password]);

  const onPressLogin = async () => {
    if (!canSubmit) {
      Alert.alert('Missing info', 'Please enter your email/phone and password.');
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const login = await apiPostJson('/api/auth/login', {
        email: identifier.trim(),
        password: password,
      });

      const token = login?.token || login?.accessToken || login?.jwt || login?.data?.token;
      if (token) {
        setAuthToken(token);
      }

      const serverRole = login?.role || login?.user?.role;
      const userName = login?.user?.name || login?.name || 'User';
      const brandName = login?.user?.profileId?.brandName || 'PetCare Plus';
      const representativeName = login?.user?.profileId?.representativeName || userName;
      
      // Store user data in Redux
      dispatch(setUserData({
        ...login,
        role: serverRole,
        name: userName,
        brandName: brandName,
        representativeName: representativeName,
        token: token
      }));

      if (!serverRole) {
        Alert.alert('Login failed', 'Server did not return a user role.');
        return;
      }

      if (typeof onLogin === 'function') {
        onLogin(String(serverRole).toLowerCase(), userName);
        return;
      }

      Alert.alert('Login', 'Logged in.');
    } catch (e) {
      Alert.alert('Login failed', e?.message || 'Unable to login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ImageBackground
        source={require('../../../assets/dog7.webp')}
        style={styles.bg}
        imageStyle={styles.bgImage}
        blurRadius={2}
        resizeMode="cover">
        <View style={styles.bgOverlay} />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}>
          <View style={styles.screenWrap}>
            <View style={styles.header}>
              <View style={styles.logoWrap}>
                <Image
                  source={require('../../../assets/paws.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.headerTextWrap}>
                <Text style={styles.appName}>Connecting Paws</Text>
                <Text style={styles.tagline}>Uniting Pets & People</Text>
              </View>
            </View>

            <View style={styles.contentArea}>
              <View style={styles.card}>
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>Sign in </Text>

                <View style={styles.inputGroup}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color="rgba(0,0,0)"
                    style={styles.leftIcon}
                  />
                <TextInput
                  placeholder="Email or Mobile Number"
                  placeholderTextColor="rgba(0,0,0,0.45)"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={[styles.input, styles.inputWithLeft]}
                />
              </View>

              <View style={styles.inputGroup}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="rgba(0,0,0)"
                  style={styles.leftIcon}
                />
                <TextInput
                  placeholder="Password"
                  placeholderTextColor="rgba(0,0,0,0.45)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  style={[styles.input, styles.inputWithLeft, styles.inputWithRight]}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowPassword(s => !s)}
                  style={styles.rightAction}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="rgba(0,0,0)"
                  />
                </Pressable>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => setRememberMe(v => !v)}
                style={styles.checkboxRow}>
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe ? (
                    <Ionicons name="checkmark" size={14} color="#0F1B14" />
                  ) : null}
                </View>
                <Text style={styles.checkboxLabel}>Remember me</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={onPressLogin}
                style={[styles.primaryBtn, !canSubmit && styles.primaryBtnDisabled]}
                disabled={!canSubmit || isSubmitting}>
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Login</Text>
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => Alert.alert('Forgot password', 'Not implemented yet.')}
                style={styles.linkBtn}>
                <Text style={styles.linkText}>Forgot Password?</Text>
              </Pressable>

              <View style={styles.footer}>
                <Text style={styles.footerText}>New here? </Text>
                <Pressable accessibilityRole="button" onPress={onGoToRegister}>
                  <Text style={styles.footerLink}>Register Now</Text>
                </Pressable>
              </View>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  safeArea: {flex: 1, backgroundColor: ACCENT},
  bg: {flex: 1},
  bgImage: {
    alignSelf: 'center',
  },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(42,161,152,0.18)',
  },
  screenWrap: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 14,
    alignItems: 'center',
  },
  contentArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 30,
    marginTop: 40,
  },
  logoWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {width: 35, height: 35, tintColor: '#FFFFFF'},
  headerTextWrap: {alignItems: 'flex-start'},
  appName: {fontSize: 25, fontWeight: '900', color: 'rgba(0, 0, 0, 0.6)'},
  tagline: {fontSize: 13, fontWeight: '700', color: 'rgba(0, 0, 0, 0.6)'},
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 25,
    backgroundColor: 'rgba(255,255,255,0.50)',
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 10},
    elevation: 4,
    marginTop: 6,
  },
  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: '#2C2C2C',
    marginTop: 6,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '900',
    color: '#2C2C2C',
    marginBottom: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
    marginBottom: 6,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(0,0,0,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: 'rgba(121,147,120,0.55)',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(0,0,0,0.72)',
  },
  inputGroup: {
    position: 'relative',
    marginBottom: 12,
  },
  leftIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    marginTop: -9,
    includeFontPadding: false,
  },
  input: {
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(0,0,0,0.18)',
    color: '#1D1D1D',
  },
  inputWithLeft: {
    paddingLeft: 42,
  },
  inputWithRight: {
    paddingRight: 44,
  },
  rightAction: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCENT,
    marginTop: 6,
  },
  primaryBtnDisabled: {
    opacity: 1,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  linkBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  linkText: {
    color: 'rgba(0,0,0,0.55)',
    fontWeight: '800',
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    color: 'rgba(0,0,0,0.6)',
    fontSize: 13,
    fontWeight: '800',
  },
  footerLink: {
    color: '#0F1B14',
    fontSize: 13,
    fontWeight: '900',
  },

  roleTabsContainer: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.40)',
    borderRadius: 18,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000',
    shadowOpacity: 1.88,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 6},
    elevation: 3,
    marginBottom: 0,
  },
  roleTabsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  roleTab: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    minWidth: 82,
  },
  roleTabActive: {
    backgroundColor: ACCENT,
    shadowColor: '#000000b4',
    shadowOpacity: 0.10,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 8},
    elevation: 4,
  },
  roleIcon: {
    marginRight: 0,
  },
  roleTabText: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.9)',
  },
  roleTabTextActive: {
    color: '#FFFFFF',
  },
});
