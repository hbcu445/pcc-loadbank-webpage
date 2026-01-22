import { ReactNode, useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "./ui/button";
import { LogOut, Calendar, ListChecks, FileText, Upload } from "lucide-react";

interface MainLayoutProps {
  children: ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function MainLayout({ children, currentView, onViewChange }: MainLayoutProps) {
  const [bibleVerse, setBibleVerse] = useState<{ verse: string; reference: string } | null>(null);
  const logoutMutation = trpc.auth.logoutPassword.useMutation();
  const { data: verseData } = trpc.bibleVerses.getRandom.useQuery();

  // Update Bible verse every 3 minutes
  useEffect(() => {
    if (verseData) {
      setBibleVerse(verseData);
    }
    
    const interval = setInterval(() => {
      // Trigger refetch by changing a dummy state
      window.location.reload();
    }, 3 * 60 * 1000); // 3 minutes

    return () => clearInterval(interval);
  }, [verseData]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        window.location.reload();
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img 
                src="/logos/GeneratorSource_Logo_Wide.jpg" 
                alt="Generator Source" 
                className="h-12 object-contain bg-white px-3 py-1 rounded"
              />
              <div className="text-sm">
                <p className="font-semibold">Generator Source</p>
                <p className="text-primary-foreground/80">Sales • Rentals • Service</p>
              </div>
            </div>
            
            <div className="text-right text-sm">
              <p className="font-semibold">Contact: Mr. Louis Slaughter</p>
              <p className="text-primary-foreground/80">250 Brent Lane, Pensacola, FL</p>
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="bg-white/10 border-white/20 hover:bg-white/20 text-white"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Banner with Logos */}
      <div className="bg-gradient-to-r from-secondary via-primary to-secondary text-white py-6 shadow-md">
        <div className="container">
          <div className="flex items-center justify-between">
            <img 
              src="/logos/GeneratorSource_Logo_Wide.jpg" 
              alt="Generator Source" 
              className="h-16 object-contain bg-white px-4 py-2 rounded"
            />
            
            <div className="text-center flex-1 px-8">
              <h1 className="text-3xl font-bold mb-1">Load Bank Test Scheduler</h1>
              <p className="text-white/90 text-lg">Prepared for Pensacola Christian College</p>
            </div>
            
            <img 
              src="/logos/PCC_Logo_WithAddress.png" 
              alt="Pensacola Christian College" 
              className="h-16 object-contain bg-white px-4 py-2 rounded"
            />
          </div>
        </div>
      </div>

      {/* Bible Verse */}
      {bibleVerse && (
        <div className="bg-accent/10 border-y border-accent/20 py-3">
          <div className="container text-center">
            <p className="text-sm italic text-foreground/80">
              "{bibleVerse.verse}"
            </p>
            <p className="text-xs font-semibold text-accent-foreground mt-1">
              — {bibleVerse.reference}
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-10 shadow-sm">
        <div className="container">
          <div className="flex gap-1 py-2">
            <Button
              variant={currentView === "calendar" ? "default" : "ghost"}
              onClick={() => onViewChange("calendar")}
              className="gap-2"
            >
              <Calendar className="h-4 w-4" />
              Calendar
            </Button>
            <Button
              variant={currentView === "units" ? "default" : "ghost"}
              onClick={() => onViewChange("units")}
              className="gap-2"
            >
              <ListChecks className="h-4 w-4" />
              Units
            </Button>
            <Button
              variant={currentView === "reports" ? "default" : "ghost"}
              onClick={() => onViewChange("reports")}
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              Reports
            </Button>
            <Button
              variant={currentView === "uploads" ? "default" : "ghost"}
              onClick={() => onViewChange("uploads")}
              className="gap-2"
            >
              <Upload className="h-4 w-4" />
              Uploads
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-6 mt-auto">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <p className="font-semibold mb-1">Generator Source Load Bank Testing Services</p>
              <p className="text-primary-foreground/80">Professional • Reliable • Certified</p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-primary-foreground/80">Created with</span>
              <img 
                src="/logos/DaVinciFinalLogo.PNG" 
                alt="DaVinci.AI" 
                className="h-10 object-contain"
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
