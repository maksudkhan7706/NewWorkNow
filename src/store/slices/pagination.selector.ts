import {RootState} from '../store';

export const selectCurrentPage = (state: RootState) =>
  !!state.pagination.page ? state.pagination.page : 1;
