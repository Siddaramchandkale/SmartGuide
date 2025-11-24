import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  notes: [],
  currentNote: null,
  isLoading: false,
  isError: false,
  message: "",
};

export const noteSlice = createSlice({
  name: "notes",
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
});

export const { reset } = noteSlice.actions;
export default noteSlice.reducer;
