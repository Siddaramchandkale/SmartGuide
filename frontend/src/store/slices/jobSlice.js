import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  jobs: [],
  stats: null,
  trending: [],
  isLoading: false,
  isError: false,
  message: "",
};

export const jobSlice = createSlice({
  name: "jobs",
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
});

export const { reset } = jobSlice.actions;
export default jobSlice.reducer;
