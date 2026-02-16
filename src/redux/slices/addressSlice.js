import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  addresses: [], // { id, type, street, city, state, zip, isDefault }
  selectedAddressId: null,
};

const addressSlice = createSlice({
  name: 'address',
  initialState,
  reducers: {
    setAddresses(state, action) {
      state.addresses = action.payload;
      if (!state.selectedAddressId && action.payload.length > 0) {
        const defaultAddr = action.payload.find(a => a.isDefault);
        state.selectedAddressId = defaultAddr ? defaultAddr.id : action.payload[0].id;
      }
    },
    addAddress(state, action) {
      const newAddress = {
        ...action.payload,
        id: Date.now().toString(),
        isDefault: state.addresses.length === 0,
      };
      state.addresses.push(newAddress);
      if (newAddress.isDefault) {
        state.selectedAddressId = newAddress.id;
      }
    },
    removeAddress(state, action) {
      state.addresses = state.addresses.filter(addr => addr.id !== action.payload);
      if (state.selectedAddressId === action.payload) {
        state.selectedAddressId = state.addresses.length > 0 ? state.addresses[0].id : null;
      }
    },
    setSelectedAddress(state, action) {
      state.selectedAddressId = action.payload;
    },
  },
});

export const { setAddresses, addAddress, removeAddress, setSelectedAddress } = addressSlice.actions;
export default addressSlice.reducer;
