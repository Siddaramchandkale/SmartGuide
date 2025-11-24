import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: `Bearer ${token}` } };
};

const initialState = {
  news: [],
  savedNews: [],
  currentPage: 1,
  totalPages: 1,
  isLoading: false,
  isError: false,
  message: "",
};

// Fetch all news
export const fetchNews = createAsyncThunk(
  "news/fetchAll",
  async ({ page = 1, category, search }, thunkAPI) => {
    try {
      const params = new URLSearchParams({ page });
      if (category) params.append("category", category);
      if (search) params.append("search", search);

      const response = await axios.get(`${API_URL}/news?${params}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Fetch saved news
export const fetchSavedNews = createAsyncThunk(
  "news/fetchSaved",
  async (_, thunkAPI) => {
    try {
      const response = await axios.get(
        `${API_URL}/news/saved`,
        getAuthHeader()
      );
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Save/unsave news
export const toggleSaveNews = createAsyncThunk(
  "news/toggleSave",
  async (newsId, thunkAPI) => {
    try {
      const response = await axios.post(
        `${API_URL}/news/${newsId}/save`,
        {},
        getAuthHeader()
      );
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

export const newsSlice = createSlice({
  name: "news",
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNews.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchNews.fulfilled, (state, action) => {
        state.isLoading = false;
        state.news = action.payload.data;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchNews.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchSavedNews.fulfilled, (state, action) => {
        state.savedNews = action.payload.data;
      });
  },
});

export const { reset } = newsSlice.actions;
export default newsSlice.reducer;
