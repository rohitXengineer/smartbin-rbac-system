import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const Detect = lazy(() => import('./pages/Detect'));
const Camera = lazy(() => import('./pages/Camera'));
const History = lazy(() => import('./pages/History'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// Page transition animation
const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
      when: 'beforeChildren',
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.3,
      ease: 'easeIn',
    },
  },
};

// Page wrapper with animation
const AnimatedPage = ({ children }) => (
  <motion.div
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageVariants}
    className="min-h-screen"
  >
    {children}
  </motion.div>
);

// Skeleton loading component
const PageSkeleton = () => (
  <div className="min-h-screen pt-24 px-4 md:px-8">
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header skeleton */}
      <div className="skeleton-card h-32" />
      {/* Content skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="skeleton-card h-48" />
        <div className="skeleton-card h-48" />
        <div className="skeleton-card h-48" />
      </div>
      {/* List skeleton */}
      <div className="space-y-4">
        <div className="skeleton h-8 w-1/3" />
        <div className="skeleton-card h-24" />
        <div className="skeleton-card h-24" />
        <div className="skeleton-card h-24" />
      </div>
    </div>
  </div>
);

// Loading component
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center pt-24">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="text-center"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-500 border-t-transparent"
      />
      <p className="text-gray-500 dark:text-gray-400 animate-pulse">Loading...</p>
    </motion.div>
  </div>
);

// Animated routes wrapper
const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
        <Route path="/detect" element={<AnimatedPage><Detect /></AnimatedPage>} />
        <Route path="/camera" element={<AnimatedPage><Camera /></AnimatedPage>} />
        <Route path="/history" element={<AnimatedPage><History /></AnimatedPage>} />
        <Route path="/analytics" element={<AnimatedPage><Analytics /></AnimatedPage>} />
        <Route path="/settings" element={<AnimatedPage><Settings /></AnimatedPage>} />
        <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
        <Route path="/dashboard" element={<AnimatedPage><ProtectedRoute><Dashboard /></ProtectedRoute></AnimatedPage>} />
        <Route path="/admin" element={<AnimatedPage><AdminRoute><AdminDashboard /></AdminRoute></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ErrorBoundary>
          <Router>
            <aside className="bg-amber-100 text-amber-950 p-2 text-center relative z-[100]">Demo mode · Predictions and confidence scores are random. Check local recycling guidance.</aside>
            <Suspense fallback={<LoadingFallback />}>
              <AnimatedRoutes />
            </Suspense>
          </Router>
        </ErrorBoundary>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
