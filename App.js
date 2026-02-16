import React, { useState } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoginScreen, RegisterScreen } from './src/auth/index';
import WelcomeModal from './src/components/WelcomeModal';

import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { logout } from './src/redux/slices/userSlice';
import { persistor, store } from './src/redux/store';

import BrandHome from './src/HomePages/Brands/Brands';
import PawParentHome from './src/HomePages/PawParent/PawParent';
import ShelterHome from './src/HomePages/Shelter/Shelter';
import VolunteerHome from './src/HomePages/Voluntier/Volunteer';


function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}

function AppContent() {
  const isDarkMode = useColorScheme() === 'dark';
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.user.userInfo);
  
  const [route, setRoute] = useState(userInfo ? 'home' : 'login');
  const [showWelcome, setShowWelcome] = useState(false);

  const onLogin = (role, name) => {
    // Note: LoginScreen already dispatches setUserData, 
    // but we keep this for navigation logic
    setRoute('home');
    setShowWelcome(true);
  };

  const onLogout = () => {
    dispatch(logout());
    setRoute('login');
    setShowWelcome(false);
  };

  const userRole = userInfo?.role?.toLowerCase();
  const userName = userInfo?.name || 'User';

  // Automatically switch to home if userInfo becomes available (e.g. after rehydration)
  React.useEffect(() => {
    if (userInfo && route === 'login') {
      setRoute('home');
    }
  }, [userInfo, route]);

  const renderHome = () => {
    if (!userRole) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Loading user profile...</Text>
        </View>
      );
    }

    if (userRole === 'pawparent' || userRole === 'paw parent' || userRole === 'paw-parent') {
      return <PawParentHome onLogout={onLogout} />;
    }
    if (userRole === 'volunteer') {
      return <VolunteerHome onLogout={onLogout} />;
    }
    if (userRole === 'shelter') {
      return <ShelterHome onLogout={onLogout} />;
    }
    if (userRole === 'brand') {
      return <BrandHome onLogout={onLogout} />;
    }

    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Unknown role: {userRole}</Text>
        <TouchableOpacity onPress={onLogout} style={{ marginTop: 20, padding: 10, backgroundColor: '#ddd' }}>
          <Text>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={styles.container}>
        <WelcomeModal
          visible={showWelcome && route === 'home'}
          role={userRole}
          userName={userName}
          appName="Connecting Paws"
          onClose={() => setShowWelcome(false)}
        />

        {route === 'login' ? (
          <LoginScreen
            onGoToRegister={() => setRoute('register')}
            onLogin={onLogin}
          />
        ) : null}

        {route === 'register' ? (
          <RegisterScreen onGoToLogin={() => setRoute('login')} />
        ) : null}

        {route === 'home' ? renderHome() : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
