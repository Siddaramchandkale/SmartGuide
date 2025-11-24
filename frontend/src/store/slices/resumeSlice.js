import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  resumes: [],
  currentResume: null,
  coverLetters: [],
  isLoading: false,
  isError: false,
  message: "",
};

export const resumeSlice = createSlice({
  name: "resume",
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
});

export const { reset } = resumeSlice.actions;
export default resumeSlice.reducer;
