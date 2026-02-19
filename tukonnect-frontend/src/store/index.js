import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import eventsReducer from './slices/eventsSlice';
import notificationsReducer from './slices/notificationsSlice';
import mentorshipsReducer from './slices/mentorshipsSlice';
import jobsReducer from './slices/jobsSlice';
import forumReducer from './slices/forumSlice';
import chatReducer from './slices/chatSlice';
import searchReducer from './slices/searchSlice';
import articlesReducer from './slices/articlesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventsReducer,
    notifications: notificationsReducer,
    mentorships: mentorshipsReducer,
    jobs: jobsReducer,
    forum: forumReducer,
    chat: chatReducer,
    search: searchReducer,
    articles: articlesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// TypeScript types (commented out for JavaScript project)
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;
