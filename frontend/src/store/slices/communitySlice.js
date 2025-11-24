import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get all community posts
export const getAllPosts = createAsyncThunk(
  "community/getAllPosts",
  async (
    { page = 1, limit = 10, category, search, sort, resolved },
    { rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limit", limit);
      if (category) params.append("category", category);
      if (search) params.append("search", search);
      if (sort) params.append("sort", sort);
      if (resolved !== undefined) params.append("resolved", resolved);

      const response = await axios.get(`${API_URL}/community?${params}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch posts"
      );
    }
  }
);

// Get single post
export const getPostById = createAsyncThunk(
  "community/getPostById",
  async (postId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/community/${postId}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch post"
      );
    }
  }
);

// Create post
export const createPost = createAsyncThunk(
  "community/createPost",
  async (postData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_URL}/community`, postData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create post"
      );
    }
  }
);

// Update post
export const updatePost = createAsyncThunk(
  "community/updatePost",
  async ({ postId, postData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${API_URL}/community/${postId}`,
        postData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update post"
      );
    }
  }
);

// Delete post
export const deletePost = createAsyncThunk(
  "community/deletePost",
  async (postId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/community/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return postId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete post"
      );
    }
  }
);

// Add response
export const addResponse = createAsyncThunk(
  "community/addResponse",
  async ({ postId, content }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/community/${postId}/responses`,
        { content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add response"
      );
    }
  }
);

// Update response
export const updateResponse = createAsyncThunk(
  "community/updateResponse",
  async ({ postId, responseId, content }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${API_URL}/community/${postId}/responses/${responseId}`,
        { content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update response"
      );
    }
  }
);

// Delete response
export const deleteResponse = createAsyncThunk(
  "community/deleteResponse",
  async ({ postId, responseId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${API_URL}/community/${postId}/responses/${responseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete response"
      );
    }
  }
);

// Upvote post
export const upvotePost = createAsyncThunk(
  "community/upvotePost",
  async (postId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/community/${postId}/upvote`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return { postId, ...response.data.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upvote post"
      );
    }
  }
);

// Upvote response
export const upvoteResponse = createAsyncThunk(
  "community/upvoteResponse",
  async ({ postId, responseId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/community/${postId}/responses/${responseId}/upvote`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return { postId, responseId, ...response.data.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upvote response"
      );
    }
  }
);

// Accept response
export const acceptResponse = createAsyncThunk(
  "community/acceptResponse",
  async ({ postId, responseId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/community/${postId}/responses/${responseId}/accept`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to accept response"
      );
    }
  }
);

// Get my posts
export const getMyPosts = createAsyncThunk(
  "community/getMyPosts",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/community/my-posts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch your posts"
      );
    }
  }
);

const communitySlice = createSlice({
  name: "community",
  initialState: {
    posts: [],
    currentPost: null,
    myPosts: [],
    total: 0,
    page: 1,
    pages: 1,
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: "",
  },
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = "";
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all posts
      .addCase(getAllPosts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.posts = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
      })
      .addCase(getAllPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get post by ID
      .addCase(getPostById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getPostById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentPost = action.payload;
      })
      .addCase(getPostById.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Create post
      .addCase(createPost.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.posts.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Update post
      .addCase(updatePost.fulfilled, (state, action) => {
        state.isSuccess = true;
        const index = state.posts.findIndex(
          (p) => p._id === action.payload._id
        );
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
        if (state.currentPost?._id === action.payload._id) {
          state.currentPost = action.payload;
        }
      })
      // Delete post
      .addCase(deletePost.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.posts = state.posts.filter((p) => p._id !== action.payload);
        if (state.currentPost?._id === action.payload) {
          state.currentPost = null;
        }
      })
      // Add response
      .addCase(addResponse.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.currentPost = action.payload;
      })
      // Update response
      .addCase(updateResponse.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.currentPost = action.payload;
      })
      // Delete response
      .addCase(deleteResponse.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.currentPost = action.payload;
      })
      // Accept response
      .addCase(acceptResponse.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.currentPost = action.payload;
      })
      // Get my posts
      .addCase(getMyPosts.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.myPosts = action.payload;
      });
  },
});

export const { reset, clearCurrentPost } = communitySlice.actions;
export default communitySlice.reducer;
