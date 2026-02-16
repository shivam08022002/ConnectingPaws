import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  orders: [], // { id, items, totalAmount, date, status, paymentMethod, address }
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    placeOrder(state, action) {
      const newOrder = {
        ...action.payload,
        id: 'ORD' + Date.now().toString().slice(-8),
        date: new Date().toISOString(),
        status: 'Processing',
      };
      state.orders.unshift(newOrder);
    },
  },
});

export const { placeOrder } = orderSlice.actions;
export default orderSlice.reducer;
