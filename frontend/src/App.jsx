import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import { NotFoundState } from "./components/common/StateFeedback";
import BrowsePropertiesPage from "./pages/BrowsePropertiesPage";
import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import {
  AboutUsPage,
  ContactUsPage,
  PrivacyPolicyPage,
  TermsPage,
} from "./pages/public/StaticPages";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import TenantDashboardPage from "./pages/tenant/TenantDashboardPage";
import OwnerDashboardPage from "./pages/owner/OwnerDashboardPage";
import OwnerKycPage from "./pages/owner/OwnerKycPage";
import AddPropertyPage from "./pages/owner/AddPropertyPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<BrowsePropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/about" element={<AboutUsPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            <Route
              path="/tenant/dashboard"
              element={
                <ProtectedRoute allowedRoles={["tenant"]}>
                  <TenantDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={["owner"]}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/kyc"
              element={
                <ProtectedRoute allowedRoles={["owner"]}>
                  <OwnerKycPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/properties/new"
              element={
                <ProtectedRoute allowedRoles={["owner"]}>
                  <AddPropertyPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundState />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
