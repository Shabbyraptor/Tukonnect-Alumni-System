import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import articlesAPI from '../../api/articles';
import requestCache from '../../utils/requestCache';

// Async thunks
export const fetchArticles = createAsyncThunk(
  'articles/fetchArticles',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.getArticles(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchArticle = createAsyncThunk(
  'articles/fetchArticle',
  async (id, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.getArticle(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createArticle = createAsyncThunk(
  'articles/createArticle',
  async (articleData, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.createArticle(articleData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateArticle = createAsyncThunk(
  'articles/updateArticle',
  async ({ id, articleData }, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.updateArticle(id, articleData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteArticle = createAsyncThunk(
  'articles/deleteArticle',
  async (id, { rejectWithValue }) => {
    try {
      await articlesAPI.deleteArticle(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleArticleLike = createAsyncThunk(
  'articles/toggleLike',
  async ({ id, isLiked }, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.toggleLike(id, isLiked);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleArticleBookmark = createAsyncThunk(
  'articles/toggleBookmark',
  async (id, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.toggleBookmark(id);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchArticleComments = createAsyncThunk(
  'articles/fetchComments',
  async (id, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.getComments(id);
      return { articleId: id, comments: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addArticleComment = createAsyncThunk(
  'articles/addComment',
  async ({ id, commentData }, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.addComment(id, commentData);
      return { articleId: id, comment: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleCommentLike = createAsyncThunk(
  'articles/toggleCommentLike',
  async ({ commentId, isLiked }, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.toggleCommentLike(commentId, isLiked);
      return { commentId, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchFeaturedArticles = createAsyncThunk(
  'articles/fetchFeatured',
  async (_, { rejectWithValue, getState }) => {
    const state = getState();
    // Prevent duplicate requests if already loading or data exists
    if (state.articles.loading || state.articles.featuredArticles.length > 0) {
      return state.articles.featuredArticles;
    }
    
    try {
      const response = await articlesAPI.getFeaturedArticles();
      return response;
    } catch (error) {
      // Clear cache on network errors to allow retry
      if (error.code === 'ERR_NETWORK' || error.code === 'ERR_CONNECTION_REFUSED') {
        requestCache.delete('featured-articles');
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchTrendingArticles = createAsyncThunk(
  'articles/fetchTrending',
  async (_, { rejectWithValue, getState }) => {
    const state = getState();
    // Prevent duplicate requests if already loading or data exists
    if (state.articles.loading || state.articles.trendingArticles.length > 0) {
      return state.articles.trendingArticles;
    }
    
    try {
      const response = await articlesAPI.getTrendingArticles();
      return response;
    } catch (error) {
      // Clear cache on network errors to allow retry
      if (error.code === 'ERR_NETWORK' || error.code === 'ERR_CONNECTION_REFUSED') {
        requestCache.delete('trending-articles');
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchBookmarkedArticles = createAsyncThunk(
  'articles/fetchBookmarked',
  async (_, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.getBookmarkedArticles();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchUserArticles = createAsyncThunk(
  'articles/fetchUserArticles',
  async (_, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.getUserArticles();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchArticles = createAsyncThunk(
  'articles/search',
  async ({ query, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await articlesAPI.searchArticles(query, filters);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Initial state
const initialState = {
  articles: [],
  currentArticle: null,
  featuredArticles: [],
  trendingArticles: [],
  bookmarkedArticles: [],
  userArticles: [],
  searchResults: [],
  comments: {},
  loading: false,
  error: null,
  pagination: {
    count: 0,
    next: null,
    previous: null,
    page: 1,
    pageSize: 10
  }
};

// Articles slice
const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentArticle: (state) => {
      state.currentArticle = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearComments: (state, action) => {
      if (action.payload) {
        delete state.comments[action.payload];
      } else {
        state.comments = {};
      }
    },
    updateArticleInList: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.articles.findIndex(article => article.id === id);
      if (index !== -1) {
        state.articles[index] = { ...state.articles[index], ...updates };
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch articles
      .addCase(fetchArticles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.loading = false;
        state.articles = action.payload.results || action.payload;
        state.pagination = {
          count: action.payload.count || action.payload.length,
          next: action.payload.next,
          previous: action.payload.previous,
          page: action.payload.page || 1,
          pageSize: action.payload.page_size || 10
        };
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch single article
      .addCase(fetchArticle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchArticle.fulfilled, (state, action) => {
        state.loading = false;
        state.currentArticle = action.payload;
      })
      .addCase(fetchArticle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create article
      .addCase(createArticle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createArticle.fulfilled, (state, action) => {
        state.loading = false;
        if (state.articles && Array.isArray(state.articles)) {
          state.articles.unshift(action.payload);
        } else {
          state.articles = [action.payload];
        }
      })
      .addCase(createArticle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update article
      .addCase(updateArticle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateArticle.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.articles.findIndex(article => article.id === action.payload.id);
        if (index !== -1) {
          state.articles[index] = action.payload;
        }
        if (state.currentArticle && state.currentArticle.id === action.payload.id) {
          state.currentArticle = action.payload;
        }
      })
      .addCase(updateArticle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete article
      .addCase(deleteArticle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteArticle.fulfilled, (state, action) => {
        state.loading = false;
        state.articles = state.articles.filter(article => article.id !== action.payload);
        if (state.currentArticle && state.currentArticle.id === action.payload) {
          state.currentArticle = null;
        }
      })
      .addCase(deleteArticle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle article like
      .addCase(toggleArticleLike.fulfilled, (state, action) => {
        const { id, is_liked, like_count } = action.payload;
        const index = state.articles.findIndex(article => article.id === id);
        if (index !== -1) {
          state.articles[index].is_liked = is_liked;
          state.articles[index].like_count = like_count;
        }
        if (state.currentArticle && state.currentArticle.id === id) {
          state.currentArticle.is_liked = is_liked;
          state.currentArticle.like_count = like_count;
        }
      })

      // Toggle article bookmark
      .addCase(toggleArticleBookmark.fulfilled, (state, action) => {
        const { id, is_bookmarked } = action.payload;
        const index = state.articles.findIndex(article => article.id === id);
        if (index !== -1) {
          state.articles[index].is_bookmarked = is_bookmarked;
        }
        if (state.currentArticle && state.currentArticle.id === id) {
          state.currentArticle.is_bookmarked = is_bookmarked;
        }
      })

      // Fetch article comments
      .addCase(fetchArticleComments.fulfilled, (state, action) => {
        const { articleId, comments } = action.payload;
        state.comments[articleId] = comments;
      })

      // Add article comment
      .addCase(addArticleComment.fulfilled, (state, action) => {
        const { articleId, comment } = action.payload;
        if (state.comments[articleId]) {
          state.comments[articleId].unshift(comment);
        }
        if (state.currentArticle && state.currentArticle.id === articleId) {
          state.currentArticle.comment_count += 1;
        }
      })

      // Toggle comment like
      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        const { commentId, is_liked, like_count } = action.payload;
        Object.keys(state.comments).forEach(articleId => {
          const comments = state.comments[articleId];
          const commentIndex = comments.findIndex(comment => comment.id === commentId);
          if (commentIndex !== -1) {
            comments[commentIndex].is_liked = is_liked;
            comments[commentIndex].like_count = like_count;
          }
        });
      })

      // Fetch featured articles
      .addCase(fetchFeaturedArticles.fulfilled, (state, action) => {
        state.featuredArticles = action.payload;
      })

      // Fetch trending articles
      .addCase(fetchTrendingArticles.fulfilled, (state, action) => {
        state.trendingArticles = action.payload;
      })

      // Fetch bookmarked articles
      .addCase(fetchBookmarkedArticles.fulfilled, (state, action) => {
        state.bookmarkedArticles = action.payload;
      })

      // Fetch user articles
      .addCase(fetchUserArticles.fulfilled, (state, action) => {
        state.userArticles = action.payload;
      })

      // Search articles
      .addCase(searchArticles.fulfilled, (state, action) => {
        state.searchResults = action.payload.results || action.payload;
      });
  }
});

export const {
  clearError,
  clearCurrentArticle,
  clearSearchResults,
  clearComments,
  updateArticleInList
} = articlesSlice.actions;

export default articlesSlice.reducer;
