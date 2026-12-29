import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import RouteErrorBoundary from "./components/common/RouteErrorBoundary";
import GlobalAmbientBackground from "./components/common/GlobalAmbientBackground";
import { LoadingState, NotFoundState } from "./components/common/StateFeedback";
import BrowsePropertiesPage from "./pages/BrowsePropertiesPage";

const PropertyDetailsPage = lazy(() => import("./pages/PropertyDetailsPage"));
const AboutUsPage = lazy(() =>
  import("./pages/public/StaticPages").then((m) => ({ default: m.AboutUsPage }))
);
const ContactUsPage = lazy(() =>
  import("./pages/public/StaticPages").then((m) => ({
    default: m.ContactUsPage,
  }))
);
const PrivacyPolicyPage = lazy(() =>
  import("./pages/public/StaticPages").then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);
const TermsPage = lazy(() =>
  import("./pages/public/StaticPages").then((m) => ({ default: m.TermsPage }))
);
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const VerifyEmailPage = lazy(() => import("./pages/auth/VerifyEmailPage"));
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage"));
const TenantDashboardPage = lazy(() =>
  import("./pages/tenant/TenantDashboardPage")
);
const OwnerDashboardPage = lazy(() =>
  import("./pages/owner/OwnerDashboardPage")
);
const OwnerKycPage = lazy(() => import("./pages/owner/OwnerKycPage"));
const AddPropertyPage = lazy(() => import("./pages/owner/AddPropertyPage"));
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage")
);
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <GlobalAmbientBackground />
        <div className="relative z-10 flex min-h-screen flex-col">
          <BrowserRouter>
            <RouteErrorBoundary>
              <Suspense fallback={<LoadingState message="Loading page..." />}>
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

                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute allowedRoles={["tenant", "owner", "admin"]}>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<NotFoundState />} />
                </Route>
                </Routes>
              </Suspense>
            </RouteErrorBoundary>
          </BrowserRouter>
        </div>
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </MotionConfig>
  );
}
