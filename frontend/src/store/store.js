import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import newsReducer from "./slices/newsSlice";
import jobReducer from "./slices/jobSlice";
import quizReducer from "./slices/quizSlice";
import resumeReducer from "./slices/resumeSlice";
import noteReducer from "./slices/noteSlice";
import chatReducer from "./slices/chatSlice";
import communityReducer from "./slices/communitySlice";
import notificationReducer from "./slices/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    news: newsReducer,
    jobs: jobReducer,
    quiz: quizReducer,
    resume: resumeReducer,
    notes: noteReducer,
    chat: chatReducer,
    community: communityReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
