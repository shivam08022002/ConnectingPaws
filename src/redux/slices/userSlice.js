import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userInfo: null, // { name, email, role, token }
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserData: (state, action) => {
      state.userInfo = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    logout: (state) => {
      state.userInfo = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setUserData, logout } = userSlice.actions;
export default userSlice.reducer;
