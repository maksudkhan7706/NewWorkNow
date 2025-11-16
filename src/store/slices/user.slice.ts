import {UserState} from '@/types/user';
import {createSlice} from '@reduxjs/toolkit';

const initialState: UserState = {
  token: '',
  userDetails: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    userLogout: state => {
      state.token = '';
      state.userDetails = null;
    },

    userLogin: (state, action) => {
      state.userDetails = action.payload;
      state.token = action.payload.access_token;
    },

    setUserDetails: (state, action) => {
      state.userDetails = {...state.userDetails, ...action.payload};
    },
  },
});

export const {userLogout, userLogin, setUserDetails} = userSlice.actions;

export default userSlice;
