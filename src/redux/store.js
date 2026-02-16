import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';

import { Platform } from 'react-native';
import addressReducer from './slices/addressSlice';
import cartReducer from './slices/cartSlice';
import orderReducer from './slices/orderSlice';
import userReducer from './slices/userSlice';

// Lazy load AsyncStorage to prevent top-level crash
const getStorage = () => {
  if (Platform.OS === 'web') {
    try {
      return require('redux-persist/lib/storage').default;
    } catch (e) {
      console.debug('Web storage not found, falling back to noop');
    }
  }

  try {
    const AS = require('@react-native-async-storage/async-storage');
    const AsyncStorage = AS.default || AS;
    if (!AsyncStorage) {
      throw new Error('AsyncStorage is null');
    }
    return AsyncStorage;
  } catch (e) {
    console.debug('Redux Persist: AsyncStorage not available, using noop storage', e);
    return {
      getItem: () => Promise.resolve(null),
      setItem: () => Promise.resolve(),
      removeItem: () => Promise.resolve(),
    };
  }
};

const storage = getStorage();

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['cart', 'user', 'address', 'order'],
};

const rootReducer = combineReducers({
  cart: cartReducer,
  user: userReducer,
  address: addressReducer,
  order: orderReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

