import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useState, useEffect } from "react";
import { trpc } from "./lib/trpc";
import Login from "./pages/Login";
import MainLayout from "./components/MainLayout";
import CalendarView from "./pages/CalendarView";
import UnitsView from "./pages/UnitsView";
import ReportsView from "./pages/ReportsView";
import UploadsView from "./pages/UploadsView";
import AdminReports from "./pages/AdminReports";
import { Loader2 } from "lucide-react";

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentView, setCurrentView] = useState("calendar");
  
  const { data: authStatus, isLoading } = trpc.auth.checkAuth.useQuery();

  useEffect(() => {
    if (authStatus) {
      setIsAuthenticated(authStatus.authenticated);
    }
  }, [authStatus]);

  if (isLoading || isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <MainLayout currentView={currentView} onViewChange={setCurrentView}>
      {currentView === "calendar" && <CalendarView />}
      {currentView === "units" && <UnitsView />}
      {currentView === "reports" && <ReportsView />}
      {currentView === "uploads" && <UploadsView />}
      {currentView === "admin-reports" && <AdminReports />}
    </MainLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
