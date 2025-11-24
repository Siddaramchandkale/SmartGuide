import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  quizzes: [],
  currentQuiz: null,
  attempts: [],
  isLoading: false,
  isError: false,
  message: "",
};

export const quizSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
});

export const { reset } = quizSlice.actions;
export default quizSlice.reducer;
