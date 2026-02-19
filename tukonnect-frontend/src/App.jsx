import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import UnifiedHome from './pages/UnifiedHome';
import Article from './pages/Article';
import ArticlesList from './pages/ArticlesList';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Notifications from './features/notifications/Notifications';
import EventsList from './features/events/EventsList';
import EventDetail from './features/events/EventDetail';
import MyEvents from './features/events/MyEvents';
import CreateEvent from './features/events/CreateEvent';
import MentorshipsList from './features/mentorships/MentorshipsList';
import MentorshipRequests from './features/mentorships/MentorshipRequests';
import MentorshipSessions from './features/mentorships/MentorshipSessions';
import JobsList from './features/jobs/JobsList';
import JobDetail from './features/jobs/JobDetail';
import MyApplications from './features/jobs/MyApplications';
import CreateJob from './features/jobs/CreateJob';
import ForumList from './features/forum/ForumList';
import ThreadDetail from './features/forum/ThreadDetail';
import NewThread from './features/forum/NewThread';
import ChatList from './features/chat/ChatList';
import ChatRoom from './features/chat/ChatRoom';
import Editor from './pages/Editor';
import SearchResults from './pages/SearchResults';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <ErrorBoundary>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<UnifiedHome />} />
                <Route path="articles" element={<ArticlesList />} />
                <Route path="articles/:id" element={<Article />} />
                <Route path="events" element={<EventsList />} />
                <Route 
                  path="events/create" 
                  element={
                    <ProtectedRoute>
                      <CreateEvent />
                    </ProtectedRoute>
                  } 
                />
                <Route path="events/:id" element={<EventDetail />} />
                <Route 
                  path="my-events" 
                  element={
                    <ProtectedRoute>
                      <MyEvents />
                    </ProtectedRoute>
                  } 
                />
                <Route path="mentorships" element={<MentorshipsList />} />
                <Route 
                  path="mentorships/requests" 
                  element={
                    <ProtectedRoute>
                      <MentorshipRequests />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="mentorships/sessions" 
                  element={
                    <ProtectedRoute>
                      <MentorshipSessions />
                    </ProtectedRoute>
                  } 
                />
                <Route path="jobs" element={<JobsList />} />
                <Route 
                  path="jobs/create" 
                  element={
                    <ProtectedRoute>
                      <CreateJob />
                    </ProtectedRoute>
                  } 
                />
                <Route path="jobs/:id" element={<JobDetail />} />
                <Route 
                  path="my-applications" 
                  element={
                    <ProtectedRoute>
                      <MyApplications />
                    </ProtectedRoute>
                  } 
                />
                <Route path="forum" element={<ForumList />} />
                <Route path="forum/:id" element={<ThreadDetail />} />
                <Route 
                  path="forum/new" 
                  element={
                    <ProtectedRoute>
                      <NewThread />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="chat" 
                  element={
                    <ProtectedRoute>
                      <ChatList />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="chat/:id" 
                  element={
                    <ProtectedRoute>
                      <ChatRoom />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="profile/:id" 
                  element={<Profile />} 
                />
                <Route 
                  path="profile/edit" 
                  element={
                    <ProtectedRoute>
                      <EditProfile />
                    </ProtectedRoute>
                  } 
                />
                <Route path="search" element={<SearchResults />} />
                <Route 
                  path="notifications" 
                  element={
                    <ProtectedRoute>
                      <Notifications />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="write" 
                  element={
                    <ProtectedRoute>
                      <Editor />
                    </ProtectedRoute>
                  } 
                />
                {/* Add more routes here as you create them */}
              </Route>
            </Routes>
          </Router>
        </ErrorBoundary>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
