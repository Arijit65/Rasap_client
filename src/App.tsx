import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import Layout from './components/cmsfullform/layout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Pages
import DashboardPage from './pages/dashboard'
import DashboardCMSPage from './pages/dashboard-cms'
import DashboardSaaSPage from './pages/dashboard-saas'
import SettingsPage from './pages/settings'
import PluginsPage from './pages/plugins'
import BlankPage from './pages/blank'

// Auth Pages
import LoginPage from './pages/auth/login'
import RegisterPage from './pages/auth/register'
import ForgotPage from './pages/auth/forgot'
import ResetPasswordPage from './pages/auth/reset-password'

// Plugin Settings Pages
import SuperCacheSettings from './pages/plugins/super-cache/settings'
import AllsiteSEOSettings from './pages/plugins/allsite-seo/settings'

// Onboarding Pages
import OnboardingListPage from './pages/onboarding-list'
import OnboardingFormPage from './pages/onboarding-form'

// SMO Pages
import SmoListPage from './pages/smo-list'
import SmoFormPage from './pages/smo-form'

export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/forgot" element={<ForgotPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

          {/* Protected Dashboard Routes with Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard-cms" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard-cms" element={<DashboardCMSPage />} />
              <Route path="/dashboard-saas" element={<DashboardSaaSPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/plugins" element={<PluginsPage />} />
              <Route path="/plugins/super-cache/settings" element={<SuperCacheSettings />} />
              <Route path="/plugins/allsite-seo/settings" element={<AllsiteSEOSettings />} />
              <Route path="/onboarding/list" element={<OnboardingListPage />} />
              <Route path="/onboarding/form" element={<OnboardingFormPage />} />
              <Route path="/onboarding/form/:id" element={<OnboardingFormPage />} />
              <Route path="/smo/list" element={<SmoListPage />} />
              <Route path="/smo/form" element={<SmoFormPage />} />
              <Route path="/smo/form/:id" element={<SmoFormPage />} />
              <Route path="/blank" element={<BlankPage />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  )
}
