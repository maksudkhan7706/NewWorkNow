import {RootState} from '../store';

export const selectIsAuthenticated = (state: RootState) => !!state.user.token;
export const selectUserToken = (state: RootState) => state.user.token;
export const selectUserDetails = (state: RootState) => state.user.userDetails;
export const selectUser = (state: RootState) => state.user;
export const selectUserRole = (state: RootState) => state.user.userDetails?.role;