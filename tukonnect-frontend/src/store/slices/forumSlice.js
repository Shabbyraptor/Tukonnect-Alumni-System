import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { forumAPI } from '../../api';

// Async thunks for forum operations
export const fetchThreads = createAsyncThunk(
  'forum/fetchThreads',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getThreads(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchThread = createAsyncThunk(
  'forum/fetchThread',
  async (threadId, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getThread(threadId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createThread = createAsyncThunk(
  'forum/createThread',
  async (threadData, { rejectWithValue }) => {
    try {
      const response = await forumAPI.createThread(threadData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateThread = createAsyncThunk(
  'forum/updateThread',
  async ({ threadId, threadData }, { rejectWithValue }) => {
    try {
      const response = await forumAPI.updateThread(threadId, threadData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteThread = createAsyncThunk(
  'forum/deleteThread',
  async (threadId, { rejectWithValue }) => {
    try {
      const response = await forumAPI.deleteThread(threadId);
      return { threadId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchThreadPosts = createAsyncThunk(
  'forum/fetchThreadPosts',
  async ({ threadId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getThreadPosts(threadId, params);
      return { threadId, posts: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createPost = createAsyncThunk(
  'forum/createPost',
  async (postData, { rejectWithValue }) => {
    try {
      const response = await forumAPI.createPost(postData);
      return { threadId: postData.thread, post: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updatePost = createAsyncThunk(
  'forum/updatePost',
  async ({ postId, postData }, { rejectWithValue }) => {
    try {
      const response = await forumAPI.updatePost(postId, postData);
      return { threadId: postData.thread, postId, post: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deletePost = createAsyncThunk(
  'forum/deletePost',
  async ({ postId, threadId }, { rejectWithValue }) => {
    try {
      const response = await forumAPI.deletePost(postId);
      return { threadId, postId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleThreadLike = createAsyncThunk(
  'forum/toggleThreadLike',
  async (threadId, { rejectWithValue }) => {
    try {
      const response = await forumAPI.toggleThreadLike(threadId);
      return { threadId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const togglePostLike = createAsyncThunk(
  'forum/togglePostLike',
  async ({ threadId, postId }, { rejectWithValue }) => {
    try {
      const response = await forumAPI.togglePostLike(threadId, postId);
      return { threadId, postId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'forum/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getCategories();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchTags = createAsyncThunk(
  'forum/fetchTags',
  async (_, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getTags();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchThreads = createAsyncThunk(
  'forum/searchThreads',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await forumAPI.searchThreads(searchParams);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchForumStats = createAsyncThunk(
  'forum/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await forumAPI.getStats();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  threads: [],
  currentThread: null,
  threadPosts: {},
  categories: [],
  tags: [],
  stats: {},
  loading: false,
  error: null,
  success: null,
  pagination: {
    threads: { count: 0, next: null, previous: null },
    posts: { count: 0, next: null, previous: null }
  }
};

const forumSlice = createSlice({
  name: 'forum',
  initialState,
  reducers: {
    clearForumError: (state) => {
      state.error = null;
    },
    clearForumSuccess: (state) => {
      state.success = null;
    },
    clearCurrentThread: (state) => {
      state.currentThread = null;
    },
    clearThreadPosts: (state, action) => {
      const threadId = action.payload;
      delete state.threadPosts[threadId];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch threads
      .addCase(fetchThreads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThreads.fulfilled, (state, action) => {
        state.loading = false;
        state.threads = action.payload.results || action.payload;
        state.pagination.threads = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(fetchThreads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch thread
      .addCase(fetchThread.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThread.fulfilled, (state, action) => {
        state.loading = false;
        state.currentThread = action.payload;
      })
      .addCase(fetchThread.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create thread
      .addCase(createThread.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createThread.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Thread created successfully';
        // Add to threads list
        if (Array.isArray(state.threads)) {
          state.threads.unshift(action.payload);
        }
      })
      .addCase(createThread.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update thread
      .addCase(updateThread.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateThread.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Thread updated successfully';
        // Update in threads list
        const index = state.threads.findIndex(thread => thread.id === action.payload.id);
        if (index !== -1) {
          state.threads[index] = action.payload;
        }
        // Update current thread if it matches
        if (state.currentThread && state.currentThread.id === action.payload.id) {
          state.currentThread = action.payload;
        }
      })
      .addCase(updateThread.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete thread
      .addCase(deleteThread.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteThread.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Thread deleted successfully';
        // Remove from threads list
        state.threads = state.threads.filter(thread => thread.id !== action.payload.threadId);
        // Clear current thread if it matches
        if (state.currentThread && state.currentThread.id === action.payload.threadId) {
          state.currentThread = null;
        }
      })
      .addCase(deleteThread.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch thread posts
      .addCase(fetchThreadPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThreadPosts.fulfilled, (state, action) => {
        state.loading = false;
        const { threadId, posts } = action.payload;
        state.threadPosts[threadId] = posts.results || posts;
        state.pagination.posts = {
          count: posts.count || 0,
          next: posts.next,
          previous: posts.previous
        };
      })
      .addCase(fetchThreadPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create post
      .addCase(createPost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Post created successfully';
        const { threadId, post } = action.payload;
        if (state.threadPosts[threadId]) {
          state.threadPosts[threadId].push(post);
        }
        // Update thread post count
        if (state.currentThread && state.currentThread.id === threadId) {
          state.currentThread.post_count = (state.currentThread.post_count || 0) + 1;
        }
      })
      .addCase(createPost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update post
      .addCase(updatePost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Post updated successfully';
        const { threadId, postId, post } = action.payload;
        if (state.threadPosts[threadId]) {
          const index = state.threadPosts[threadId].findIndex(p => p.id === postId);
          if (index !== -1) {
            state.threadPosts[threadId][index] = post;
          }
        }
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete post
      .addCase(deletePost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Post deleted successfully';
        const { threadId, postId } = action.payload;
        if (state.threadPosts[threadId]) {
          state.threadPosts[threadId] = state.threadPosts[threadId].filter(p => p.id !== postId);
        }
        // Update thread post count
        if (state.currentThread && state.currentThread.id === threadId) {
          state.currentThread.post_count = Math.max(0, (state.currentThread.post_count || 0) - 1);
        }
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle thread like
      .addCase(toggleThreadLike.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleThreadLike.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.response.message || 'Thread liked/unliked successfully';
        const { threadId, response } = action.payload;
        // Update thread in list
        const threadIndex = state.threads.findIndex(thread => thread.id === threadId);
        if (threadIndex !== -1) {
          state.threads[threadIndex].is_liked = response.is_liked;
          state.threads[threadIndex].like_count = response.like_count;
        }
        // Update current thread
        if (state.currentThread && state.currentThread.id === threadId) {
          state.currentThread.is_liked = response.is_liked;
          state.currentThread.like_count = response.like_count;
        }
      })
      .addCase(toggleThreadLike.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle post like
      .addCase(togglePostLike.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(togglePostLike.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.response.message || 'Post liked/unliked successfully';
        const { threadId, postId, response } = action.payload;
        if (state.threadPosts[threadId]) {
          const postIndex = state.threadPosts[threadId].findIndex(p => p.id === postId);
          if (postIndex !== -1) {
            state.threadPosts[threadId][postIndex].is_liked = response.is_liked;
            state.threadPosts[threadId][postIndex].like_count = response.like_count;
          }
        }
      })
      .addCase(togglePostLike.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories || action.payload;
      })

      // Fetch tags
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.tags = action.payload.tags || action.payload;
      })

      // Search threads
      .addCase(searchThreads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchThreads.fulfilled, (state, action) => {
        state.loading = false;
        state.threads = action.payload.results || action.payload;
        state.pagination.threads = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(searchThreads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch stats
      .addCase(fetchForumStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  }
});

export const { clearForumError, clearForumSuccess, clearCurrentThread, clearThreadPosts } = forumSlice.actions;
export default forumSlice.reducer;
