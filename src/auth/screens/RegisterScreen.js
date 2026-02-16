import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  registerBrand,
  registerPawParent,
  registerShelter,
  registerVolunteer,
} from '../../apiServices';

const ACCENT = '#799378';

const ROLES = [
  {key: 'PAWPARENT', label: 'PawParent', icon: 'paw-outline'},
  {key: 'VOLUNTEER', label: 'Volunteer', icon: 'hand-left-outline'},
  {key: 'SHELTER', label: 'Shelter', icon: 'home-outline'},
  {key: 'BRAND', label: 'Brand', icon: 'bag-outline'},
];

function isBlank(v) {
  return !v || String(v).trim().length === 0;
}

function onlyDigits(v) {
  return String(v || '').replace(/\D/g, '');
}

function maskAadhaarDigits(digits) {
  const only = String(digits || '').replace(/\D/g, '').slice(0, 12);
  const last4 = only.slice(-4);
  const maskedCount = Math.max(0, only.length - 4);
  return {digits: only, masked: `${'•'.repeat(maskedCount)}${last4}`};
}

function pickImage(setter) {
  Alert.alert('Upload', 'Choose an option', [
    {
      text: 'Camera',
      onPress: async () => {
        const res = await launchCamera({mediaType: 'photo', quality: 0.8});
        const asset = res?.assets?.[0];
        if (asset?.uri) {
          setter(asset);
        }
      },
    },
    {
      text: 'Gallery',
      onPress: async () => {
        const res = await launchImageLibrary({mediaType: 'photo', quality: 0.8});
        const asset = res?.assets?.[0];
        if (asset?.uri) {
          setter(asset);
        }
      },
    },
    {text: 'Cancel', style: 'cancel'},
  ]);
}

class TextField extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {growHeight: 0};
  }

  onContentSizeChange = e => {
    const {autoGrow, multiline} = this.props;
    if (!autoGrow || !multiline) return;
    const h = e?.nativeEvent?.contentSize?.height || 0;
    this.setState({growHeight: h});
  };

  render() {
    const {
      icon,
      label,
      labelCentered,
      placeholder,
      value,
      onChangeText,
      keyboardType,
      secureTextEntry,
      right,
      rightInside,
      error,
      multiline,
      numberOfLines,
      autoGrow,
    } = this.props;

    const minH = multiline ? 92 : 48;

    return (
      <View style={styles.fieldWrap}>
        {!!label && (
          <Text
            style={[
              styles.fieldLabel,
              labelCentered && styles.fieldLabelCentered,
            ]}>
            {label}
          </Text>
        )}
        <View style={styles.inputGroup}>
          {!!icon && (
            <Ionicons
              name={icon}
              size={18}
              color="rgba(0,0,0)"
              style={styles.leftIcon}
            />
          )}
          <TextInput
            placeholder={placeholder}
            placeholderTextColor="rgba(0,0,0,0.45)"
            value={value}
            onChangeText={onChangeText}
            autoCapitalize="none"
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry}
            multiline={multiline}
            numberOfLines={numberOfLines}
            onContentSizeChange={autoGrow && multiline ? this.onContentSizeChange : undefined}
            style={[
              styles.input,
              !!icon && styles.inputWithLeft,
              !!rightInside && styles.inputWithRight,
              multiline && styles.textarea,
              autoGrow && multiline
                ? {height: Math.max(minH, Math.ceil(this.state.growHeight) + 24)}
                : null,
            ]}
          />
          {rightInside}
          {right}
        </View>
        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
}

function QuestionField({question, value, onChangeText, error}) {
  return (
    <TextField
      icon="chatbubble-ellipses-outline"
      label={question}
      labelCentered
      placeholder="Type your answer"
      value={value}
      onChangeText={onChangeText}
      error={error}
      multiline
      numberOfLines={3}
      autoGrow
    />
  );
}

function RadioGroup({label, options, value, onChange, error}) {
  return (
    <View style={styles.fieldWrap}>
      {!!label && <Text style={styles.radioLabel}>{label}</Text>}
      <View style={styles.radioRow}>
        {options.map(opt => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              accessibilityRole="button"
              onPress={() => onChange(opt.value)}
              style={[styles.radioItem, selected && styles.radioItemSelected]}>
              <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={styles.radioText}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function Checkbox({label, value, onChange, error}) {
  return (
    <View style={styles.fieldWrap}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onChange(!value)}
        style={styles.checkboxRow}>
        <View style={[styles.checkbox, value && styles.checkboxChecked]}>
          {value ? <Ionicons name="checkmark" size={14} color="#0F1B14" /> : null}
        </View>
        <Text style={styles.checkboxLabel}>{label}</Text>
      </Pressable>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function UploadField({label, value, onPick, helperText, error}) {
  const has = !!value?.uri;
  return (
    <View style={styles.fieldWrap}>
      <Pressable accessibilityRole="button" onPress={onPick} style={styles.uploadBtn}>
        <Ionicons name="cloud-upload-outline" size={18} color="rgba(0,0,0)" />
        <Text style={styles.uploadText}>{has ? 'Change' : 'Upload'}: {label}</Text>
      </Pressable>
      {!!helperText && <Text style={styles.helperText}>{helperText}</Text>}
      {!!has && <Text style={styles.fileNameText}>{value.fileName || value.uri}</Text>}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function RegisterScreen({onGoToLogin}) {
  const [role, setRole] = useState('PAWPARENT');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

  const [pawParent, setPawParent] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilephoto: null,
    agreed: false,
  });
  const [volunteer, setVolunteer] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    aadhar: '',
    questionAnswer: '',
    aadharPhoto: null,
    confirmed: false,
  });
  const [shelter, setShelter] = useState({
    representativeName: '',
    email: '',
    password: '',
    confirmPassword: '',
    shelterName: '',
    shelterLocation: '',
    shelterCapacity: '',
    verificationDoc: null,
  });
  const [brand, setBrand] = useState({
    representativeName: '',
    email: '',
    password: '',
    confirmPassword: '',
    brandName: '',
    website: '',
    questionAnswer: '',
    brandLogo: null,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setOtpSent(false);
    setOtpValue('');
    setGeneratedOtp('');
  }, [role]);

  const validate = () => {
    const next = {};
    if (role === 'PAWPARENT') {
      if (isBlank(pawParent.name)) next.name = 'Name is required.';
      if (isBlank(pawParent.email)) next.email = 'Email is required.';
      if (pawParent.password.length < 6) next.password = 'Password must be at least 6 characters.';
      if (pawParent.confirmPassword !== pawParent.password) next.confirmPassword = 'Passwords do not match.';
      if (!pawParent.agreed) next.agreed = 'Please agree to Terms & Privacy Policy.';
    } else if (role === 'VOLUNTEER') {
      if (isBlank(volunteer.name)) next.name = 'Full Name is required.';
      if (isBlank(volunteer.email)) next.email = 'Email is required.';
      if (isBlank(volunteer.aadhar)) next.aadhar = 'Aadhar number is required.';
      if (isBlank(volunteer.questionAnswer)) next.questionAnswer = 'This field is required.';
      if (!volunteer.aadharPhoto?.uri) next.aadharPhoto = 'Please upload an Aadhar image.';
      if (volunteer.password.length < 6) next.password = 'Password must be at least 6 characters.';
      if (volunteer.confirmPassword !== volunteer.password) next.confirmPassword = 'Passwords do not match.';
      if (!volunteer.confirmed) next.confirmed = 'Please confirm the information is correct.';
    } else if (role === 'SHELTER') {
      if (isBlank(shelter.representativeName)) next.representativeName = 'Representative name is required.';
      if (isBlank(shelter.email)) next.email = 'Email is required.';
      if (shelter.password.length < 6) next.password = 'Password must be at least 6 characters.';
      if (shelter.confirmPassword !== shelter.password) next.confirmPassword = 'Passwords do not match.';
      if (isBlank(shelter.shelterName)) next.shelterName = 'Shelter name is required.';
      if (isBlank(shelter.shelterLocation)) next.shelterLocation = 'Location is required.';
      if (isBlank(shelter.shelterCapacity)) next.shelterCapacity = 'Shelter capacity is required.';
      if (!shelter.verificationDoc?.uri) next.verificationDoc = 'Shelter verification document is required.';
    } else {
      if (isBlank(brand.representativeName)) next.representativeName = 'Representative name is required.';
      if (isBlank(brand.email)) next.email = 'Email is required.';
      if (isBlank(brand.brandName)) next.brandName = 'Brand name is required.';
      if (isBlank(brand.website)) next.website = 'Website is required.';
      if (isBlank(brand.questionAnswer)) next.questionAnswer = 'This field is required.';
      if (brand.password.length < 6) next.password = 'Password must be at least 6 characters.';
      if (brand.confirmPassword !== brand.password) next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const primaryLabel = useMemo(() => {
    if (role === 'PAWPARENT') return 'Register as PawParent';
    if (role === 'VOLUNTEER') return 'Request to Register as Volunteer';
    if (role === 'SHELTER') return 'Register Shelter';
    return 'Request to Register as Brand';
  }, [role]);

  const onSendOtp = () => {
    const next = {};
    let email = '';
    if (role === 'PAWPARENT') email = pawParent.email;
    else if (role === 'VOLUNTEER') email = volunteer.email;
    else if (role === 'SHELTER') email = shelter.email;
    else email = brand.email;

    if (isBlank(email)) {
      setErrors({email: 'Email is required to send OTP.'});
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpSent(true);
    Alert.alert('OTP Sent', `An OTP has been sent to ${email} (demo: ${code}).`);
  };

  const onSubmit = async () => {
    if (isSubmitting) return;
    const ok = validate();
    if (!ok) return;

    setIsSubmitting(true);
    try {
      if (role === 'PAWPARENT') {
        await registerPawParent({
          name: pawParent.name.trim(),
          email: pawParent.email.trim(),
          password: pawParent.password,
          confirmPassword: pawParent.confirmPassword,
          profilephoto: pawParent.profilephoto,
        });
      } else if (role === 'VOLUNTEER') {
        await registerVolunteer({
          name: volunteer.name.trim(),
          email: volunteer.email.trim(),
          password: volunteer.password,
          confirmPassword: volunteer.confirmPassword,
          aadhar: volunteer.aadhar.trim(),
          questionAnswer: volunteer.questionAnswer.trim(),
          aadharPhoto: volunteer.aadharPhoto,
        });
      } else if (role === 'SHELTER') {
        await registerShelter({
          representativeName: shelter.representativeName.trim(),
          email: shelter.email.trim(),
          password: shelter.password,
          confirmPassword: shelter.confirmPassword,
          shelterName: shelter.shelterName.trim(),
          shelterLocation: shelter.shelterLocation.trim(),
          shelterCapacity: shelter.shelterCapacity.trim(),
          verificationDoc: shelter.verificationDoc,
        });
      } else {
        await registerBrand({
          representativeName: brand.representativeName.trim(),
          email: brand.email.trim(),
          password: brand.password,
          confirmPassword: brand.confirmPassword,
          brandName: brand.brandName.trim(),
          website: brand.website.trim(),
          questionAnswer: brand.questionAnswer.trim(),
          brandLogo: brand.brandLogo,
        });
      }

      const msg =
        role === 'VOLUNTEER' || role === 'BRAND'
          ? 'Registration request submitted for admin approval.'
          : 'Registration successful!';
      Alert.alert('Success', msg, [{text: 'OK', onPress: onGoToLogin}]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
      setOtpSent(false);
      setOtpValue('');
      setGeneratedOtp('');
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

            <View style={styles.roleTabsContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.roleTabsWrap}
                keyboardShouldPersistTaps="handled">
                {ROLES.map(r => {
                  const active = r.key === role;
                  return (
                    <Pressable
                      key={r.key}
                      accessibilityRole="button"
                      onPress={() => setRole(r.key)}
                      style={[styles.roleTab, active && styles.roleTabActive]}>
                      <Ionicons
                        name={r.icon}
                        size={18}
                        color={active ? '#FFFFFF' : 'rgba(255,255,255,0.9)'}
                        style={styles.roleIcon}
                      />
                      <Text
                        style={[
                          styles.roleTabText,
                          active && styles.roleTabTextActive,
                        ]}>
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.contentArea}>
              <View style={styles.card}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.cardContent}>
                <Text style={styles.title}>Create your account</Text>

                {role === 'PAWPARENT' ? (
                  <>
                    <UploadField
                      label="Profile Picture"
                      value={pawParent.profilephoto}
                      onPick={() =>
                        pickImage(asset =>
                          setPawParent(p => ({...p, profilephoto: asset})),
                        )
                      }
                      error={errors.profilephoto}
                    />
                    <TextField
                      icon="person-outline"
                      placeholder="Name"
                      value={pawParent.name}
                      onChangeText={t => setPawParent(p => ({...p, name: t}))}
                      error={errors.name}
                    />
                    <TextField
                      icon="mail-outline"
                      placeholder="Email Address"
                      value={pawParent.email}
                      onChangeText={t => setPawParent(p => ({...p, email: t}))}
                      keyboardType="email-address"
                      error={errors.email}
                      right={
                        <Pressable
                          onPress={onSendOtp}
                          disabled={otpSent}
                          style={[styles.inlineBtn, otpSent && styles.inlineBtnDisabled]}>
                          <Text style={[styles.inlineBtnText, otpSent && styles.inlineBtnTextDisabled]}>{otpSent ? 'Sent' : 'Send OTP'}</Text>
                        </Pressable>
                      }
                    />
                    {otpSent && (
                      <TextField
                        icon="key-outline"
                        placeholder="Enter OTP"
                        value={otpValue}
                        onChangeText={setOtpValue}
                        keyboardType="number-pad"
                        error={errors.otp}
                      />
                    )}
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Password"
                      value={pawParent.password}
                      onChangeText={t =>
                        setPawParent(p => ({...p, password: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.password}
                      rightInside={
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setShowPassword(s => !s)}
                          style={styles.rightAction}>
                          <Ionicons
                            name={
                              showPassword
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="rgba(0,0,0,0.5)"
                          />
                        </Pressable>
                      }
                    />
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Confirm Password"
                      value={pawParent.confirmPassword}
                      onChangeText={t =>
                        setPawParent(p => ({...p, confirmPassword: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.confirmPassword}
                    />
                    <Checkbox
                      label="I agree to the Terms & Privacy Policy"
                      value={pawParent.agreed}
                      onChange={v => setPawParent(p => ({...p, agreed: v}))}
                      error={errors.agreed}
                    />
                  </>
                ) : null}

                {role === 'VOLUNTEER' ? (
                  <>
                    <TextField
                      icon="person-outline"
                      placeholder="Name"
                      value={volunteer.name}
                      onChangeText={t =>
                        setVolunteer(p => ({...p, name: t}))
                      }
                      error={errors.name}
                    />
                    <TextField
                      icon="mail-outline"
                      placeholder="Email Address"
                      value={volunteer.email}
                      onChangeText={t => setVolunteer(p => ({...p, email: t}))}
                      keyboardType="email-address"
                      error={errors.email}
                      right={
                        <Pressable
                          onPress={onSendOtp}
                          disabled={otpSent}
                          style={[styles.inlineBtn, otpSent && styles.inlineBtnDisabled]}>
                          <Text style={[styles.inlineBtnText, otpSent && styles.inlineBtnTextDisabled]}>{otpSent ? 'Sent' : 'Send OTP'}</Text>
                        </Pressable>
                      }
                    />
                    {otpSent && (
                      <TextField
                        icon="key-outline"
                        placeholder="Enter OTP"
                        value={otpValue}
                        onChangeText={setOtpValue}
                        keyboardType="number-pad"
                        error={errors.otp}
                      />
                    )}
                    <TextField
                      icon="card-outline"
                      placeholder="Aadhar Number"
                      value={volunteer.aadhar}
                      onChangeText={t =>
                        setVolunteer(p => ({...p, aadhar: t}))
                      }
                      keyboardType="number-pad"
                      error={errors.aadhar}
                    />
                    <UploadField
                      label="Aadhar Photo (image)"
                      value={volunteer.aadharPhoto}
                      onPick={() =>
                        pickImage(asset =>
                          setVolunteer(p => ({...p, aadharPhoto: asset})),
                        )
                      }
                      helperText="We store documents securely and use them only for verification."
                      error={errors.aadharPhoto}
                    />
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Password"
                      value={volunteer.password}
                      onChangeText={t =>
                        setVolunteer(p => ({...p, password: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.password}
                      rightInside={
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setShowPassword(s => !s)}
                          style={styles.rightAction}>
                          <Ionicons
                            name={
                              showPassword
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="rgba(0,0,0,0.5)"
                          />
                        </Pressable>
                      }
                    />
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Confirm Password"
                      value={volunteer.confirmPassword}
                      onChangeText={t =>
                        setVolunteer(p => ({...p, confirmPassword: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.confirmPassword}
                    />
                    <QuestionField
                      question="Tell us why you want to volunteer"
                      value={volunteer.questionAnswer}
                      onChangeText={t =>
                        setVolunteer(p => ({...p, questionAnswer: t}))
                      }
                      error={errors.questionAnswer}
                    />
                    <Checkbox
                      label="I confirm that the information provided is correct"
                      value={volunteer.confirmed}
                      onChange={v =>
                        setVolunteer(p => ({...p, confirmed: v}))
                      }
                      error={errors.confirmed}
                    />
                  </>
                ) : null}

                {role === 'SHELTER' ? (
                  <>
                    <TextField
                      icon="person-outline"
                      placeholder="Representative Name"
                      value={shelter.representativeName}
                      onChangeText={t => setShelter(p => ({...p, representativeName: t}))}
                      error={errors.representativeName}
                    />
                    <TextField
                      icon="mail-outline"
                      placeholder="Email Address"
                      value={shelter.email}
                      onChangeText={t => setShelter(p => ({...p, email: t}))}
                      keyboardType="email-address"
                      error={errors.email}
                      right={
                        <Pressable
                          onPress={onSendOtp}
                          disabled={otpSent}
                          style={[styles.inlineBtn, otpSent && styles.inlineBtnDisabled]}>
                          <Text style={[styles.inlineBtnText, otpSent && styles.inlineBtnTextDisabled]}>{otpSent ? 'Sent' : 'Send OTP'}</Text>
                        </Pressable>
                      }
                    />
                    {otpSent && (
                      <TextField
                        icon="key-outline"
                        placeholder="Enter OTP"
                        value={otpValue}
                        onChangeText={setOtpValue}
                        keyboardType="number-pad"
                        error={errors.otp}
                      />
                    )}
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Password"
                      value={shelter.password}
                      onChangeText={t =>
                        setShelter(p => ({...p, password: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.password}
                      rightInside={
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setShowPassword(s => !s)}
                          style={styles.rightAction}>
                          <Ionicons
                            name={
                              showPassword
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="rgba(0,0,0,0.5)"
                          />
                        </Pressable>
                      }
                    />
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Confirm Password"
                      value={shelter.confirmPassword}
                      onChangeText={t =>
                        setShelter(p => ({...p, confirmPassword: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.confirmPassword}
                    />
                    <TextField
                      icon="home-outline"
                      placeholder="Shelter Name"
                      value={shelter.shelterName}
                      onChangeText={t =>
                        setShelter(p => ({...p, shelterName: t}))
                      }
                      error={errors.shelterName}
                    />
                    <TextField
                      icon="location-outline"
                      placeholder="Shelter Location"
                      value={shelter.shelterLocation}
                      onChangeText={t =>
                        setShelter(p => ({...p, shelterLocation: t}))
                      }
                      error={errors.shelterLocation}
                    />
                    <TextField
                      icon="stats-chart-outline"
                      placeholder="Shelter Capacity"
                      value={shelter.shelterCapacity}
                      onChangeText={t =>
                        setShelter(p => ({
                          ...p,
                          shelterCapacity: String(t || '').replace(/\D/g, ''),
                        }))
                      }
                      keyboardType="number-pad"
                      error={errors.shelterCapacity}
                    />
                    <UploadField
                      label="Shelter Verification Document"
                      value={shelter.verificationDoc}
                      onPick={() =>
                        pickImage(asset =>
                          setShelter(p => ({...p, verificationDoc: asset})),
                        )
                      }
                      error={errors.verificationDoc}
                    />
                  </>
                ) : null}

                {role === 'BRAND' ? (
                  <>
                    <TextField
                      icon="person-outline"
                      placeholder="Representative Name"
                      value={brand.representativeName}
                      onChangeText={t => setBrand(p => ({...p, representativeName: t}))}
                      error={errors.representativeName}
                    />
                    <TextField
                      icon="mail-outline"
                      placeholder="Email Address"
                      value={brand.email}
                      onChangeText={t => setBrand(p => ({...p, email: t}))}
                      keyboardType="email-address"
                      error={errors.email}
                      right={
                        <Pressable
                          onPress={onSendOtp}
                          disabled={otpSent}
                          style={[styles.inlineBtn, otpSent && styles.inlineBtnDisabled]}>
                          <Text style={[styles.inlineBtnText, otpSent && styles.inlineBtnTextDisabled]}>{otpSent ? 'Sent' : 'Send OTP'}</Text>
                        </Pressable>
                      }
                    />
                    {otpSent && (
                      <TextField
                        icon="key-outline"
                        placeholder="Enter OTP"
                        value={otpValue}
                        onChangeText={setOtpValue}
                        keyboardType="number-pad"
                        error={errors.otp}
                      />
                    )}
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Password"
                      value={brand.password}
                      onChangeText={t => setBrand(p => ({...p, password: t}))}
                      secureTextEntry={!showPassword}
                      error={errors.password}
                      rightInside={
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setShowPassword(s => !s)}
                          style={styles.rightAction}>
                          <Ionicons
                            name={
                              showPassword
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="rgba(0,0,0,0.5)"
                          />
                        </Pressable>
                      }
                    />
                    <TextField
                      icon="lock-closed-outline"
                      placeholder="Confirm Password"
                      value={brand.confirmPassword}
                      onChangeText={t =>
                        setBrand(p => ({...p, confirmPassword: t}))
                      }
                      secureTextEntry={!showPassword}
                      error={errors.confirmPassword}
                    />
                    <TextField
                      icon="bag-outline"
                      placeholder="Brand Name"
                      value={brand.brandName}
                      onChangeText={t =>
                        setBrand(p => ({...p, brandName: t}))
                      }
                      error={errors.brandName}
                    />
                    <TextField
                      icon="link-outline"
                      placeholder="Website"
                      value={brand.website}
                      onChangeText={t => setBrand(p => ({...p, website: t}))}
                      error={errors.website}
                    />
                    <QuestionField
                      question="Tell us more about your brand"
                      value={brand.questionAnswer}
                      onChangeText={t => setBrand(p => ({...p, questionAnswer: t}))}
                      error={errors.questionAnswer}
                    />
                    <UploadField
                      label="Brand Logo"
                      value={brand.brandLogo}
                      onPick={() =>
                        pickImage(asset =>
                          setBrand(p => ({...p, brandLogo: asset})),
                        )
                      }
                    />
                  </>
                ) : null}



                <Pressable
                  accessibilityRole="button"
                  onPress={onSubmit}
                  style={[
                    styles.primaryBtn,
                    isSubmitting && styles.primaryBtnDisabled,
                  ]}
                  disabled={isSubmitting}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#0F1B14" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      {primaryLabel}
                    </Text>
                  )}
                </Pressable>
              </ScrollView>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <Pressable accessibilityRole="button" onPress={onGoToLogin}>
                  <Text style={styles.footerLink}>Login</Text>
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
    alignItems: 'center',
  },
  contentArea: {
    flex: 1,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 40,
    marginBottom: 30,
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
    marginBottom: 14,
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
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 18,
    backgroundColor: 'rgba(255,255,255,0.50)',
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 10},
    elevation: 4,
    marginTop: 0,
    maxHeight: '90%',
  },
  cardContent: {
    paddingBottom: 6,
  },
  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '900',
    color: '#2C2C2C',
    marginBottom: 16,
  },
  fieldWrap: {
    marginBottom: 10,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(0,0,0,0.18)',
    color: '#1D1D1D',
  },
  textarea: {
    height: 92,
    paddingTop: 12,
  },
  inputWithLeft: {
    paddingLeft: 42,
  },
  inputWithRight: {
    paddingRight: 44,
  },
  rightAction: {
    position: 'absolute',
    right: 12,
    zIndex: 2,
  },
  inlineBtn: {
    backgroundColor: ACCENT,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    alignSelf: 'center',
    minWidth: 80,
    elevation: 2,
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
  inlineBtnDisabled: {
    backgroundColor: 'rgba(121, 147, 120, 0.5)',
  },
  inlineBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 6,
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '800',
    color: '#B3261E',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
    backgroundColor: 'rgba(151,188,164,0.65)',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(0,0,0,0.72)',
  },
  uploadBtn: {
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(0,0,0,0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  uploadText: {
    fontSize: 12,
    fontWeight: '900',
    color: 'rgba(0,0,0,0.7)',
  },
  helperText: {
    marginTop: 6,
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.52)',
  },
  fileNameText: {
    marginTop: 4,
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.62)',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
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
  radioLabel: {
    marginLeft: 6,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '900',
    color: 'rgba(0,0,0,0.72)',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  radioItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(0,0,0,0.18)',
    paddingHorizontal: 10,
  },
  radioItemSelected: {
    borderColor: 'rgba(0,0,0,0.26)',
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.6,
    borderColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: ACCENT,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ACCENT,
  },
  radioText: {
    fontSize: 12,
    fontWeight: '900',
    color: 'rgba(0,0,0,0.7)',
  },
  fieldLabel: {
    marginLeft: 6,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '900',
    color: 'rgba(0,0,0,0.72)',
  },
  fieldLabelCentered: {
    textAlign: 'center',
    marginLeft: 0,
  },
});
