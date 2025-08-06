import {createSlice, PayloadAction} from '@reduxjs/toolkit';

interface PaginationState {
  page: number;
}

const initialState: PaginationState = {page: 1};

const pagintationSlice = createSlice({
  name: 'jobPagination',
  initialState,
  reducers: {
    reset: () => initialState,
    nextPage: state => {
      state.page += 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
  },
});

export const {reset, nextPage, setPage} = pagintationSlice.actions;
export default pagintationSlice.reducer;
