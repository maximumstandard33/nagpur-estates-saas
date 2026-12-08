import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { AuthProvider } from '@/context/AuthContext';
import { ShortlistProvider } from '@/context/ShortlistContext';
import { AdminPage } from '@/pages/AdminPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PropertyDetailPage } from '@/pages/PropertyDetailPage';
import { StorefrontPage } from '@/pages/StorefrontPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <ShortlistProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<StorefrontPage />} />
                <Route path="/properties/:id" element={<PropertyDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </ShortlistProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
