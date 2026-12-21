import { Route, Routes } from 'react-router';
import { AuthProvider } from './context/AuthContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import TaskProvider from './context/TaskProvider.jsx';
import { ThemeProvider } from './context/ThemeProvider.jsx';
import ToastProvider from './context/ToastProvider.jsx';
import Button from './components/ui/Button.jsx';
import { useTasks } from './hooks/useTasks.js';
import CategoriesPage from './pages/CategoriesPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TasksPage from './pages/TasksPage.jsx';

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayoutWithError />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="tarefas" element={<TasksPage />} />
        <Route path="categorias" element={<CategoriesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function AppLayoutWithError() {
  const { loadError, reload } = useTasks();

  return (
    <>
      {loadError && (
        <div className="alert alert--error" role="alert">
          <span>{loadError}</span>
          <Button variant="secondary" size="sm" onClick={reload}>
            Tentar novamente
          </Button>
        </div>
      )}
      <AppLayout />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <TaskProvider>
            <AppContent />
          </TaskProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
