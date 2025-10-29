import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, MessageSquare, BookOpen, FileText, AlertCircle, LogOut, User, Gavel, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import PasswordProtectionWrapper from "@/components/PasswordProtectionWrapper";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showSOS, setShowSOS] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  };

  const handleLogout = async () => {
    sessionStorage.removeItem('app_authenticated');
    sessionStorage.removeItem('admin_authenticated');
    await base44.auth.logout();
    window.location.reload();
  };

  const handleSOS = () => {
    setShowSOS(true);
  };

  const isActive = (path) => location.pathname === path;

  // Check if current page is admin dashboard
  const isAdminPage = currentPageName === 'AdminDashboard';

  // If admin page, don't wrap with password protection
  if (isAdminPage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        {children}
      </div>
    );
  }

  return (
    <PasswordProtectionWrapper>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <style>{`
          @keyframes glow-cycle {
            0%, 100% { filter: drop-shadow(0 0 20px #FF9933) drop_shadow(0 0 40px #FF9933); }
            33% { filter: drop-shadow(0 0 20px #FFFFFF) drop_shadow(0 0 40px #FFFFFF); }
            66% { filter: drop-shadow(0 0 20px #138808) drop_shadow(0 0 40px #138808); }
          }
          
          .logo-glow {
            animation: glow-cycle 6s ease-in-out infinite;
          }
          
          .sos-pulse {
            animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.8; transform: scale(1.05); }
          }
        `}</style>

        {/* Header */}
        <header className="bg-black/40 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <Link to={createPageUrl("Home")} className="flex items-center gap-3">
                <div className="logo-glow">
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_68e0be1e766edfd7b3c1a578/72b2fe36f_Gemini_Generated_Image_38fmqn38fmqn38fm.png"
                    alt="Open Justice Logo"
                    className="h-12 w-12 rounded-lg"
                  />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Open Justice</h1>
                  <p className="text-xs text-orange-400">Free Legal Aid for India</p>
                </div>
              </Link>

              {/* SOS Button */}
              <Button
                onClick={handleSOS}
                className="sos-pulse bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-full shadow-lg shadow-red-500/50"
              >
                <AlertCircle className="w-5 h-5 mr-2" />
                SOS
              </Button>

              {/* User Menu */}
              {user && (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden md:block">
                    <p className="text-white text-sm font-medium">{user.full_name}</p>
                    <p className="text-gray-400 text-xs">{user.role}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="text-white hover:bg-white/10"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Navigation - Only show if user is logged in */}
        {user && (
          <nav className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 backdrop-blur-sm border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex gap-2 overflow-x-auto py-2">
                <Link to={createPageUrl("Home")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("Home")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <Home className="w-4 h-4 mr-2" />
                    Home
                  </Button>
                </Link>
                <Link to={createPageUrl("AIAssistant")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("AIAssistant")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    AI Assistant
                  </Button>
                </Link>
                <Link to={createPageUrl("KnowYourRights")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("KnowYourRights")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Your Rights
                  </Button>
                </Link>
                <Link to={createPageUrl("OnlineCases")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("OnlineCases")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <Gavel className="w-4 h-4 mr-2" />
                    Online Cases
                  </Button>
                </Link>
                <Link to={createPageUrl("FileComplaints")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("FileComplaints")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    File Complaint
                  </Button>
                </Link>
                <Link to={createPageUrl("Settings")}>
                  <Button
                    variant="ghost"
                    className={`${isActive(createPageUrl("Settings")) ? 'bg-white/20 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Settings
                  </Button>
                </Link>
              </div>
            </div>
          </nav>
        )}

        {/* SOS Modal */}
        {showSOS && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-red-600 rounded-2xl p-8 max-w-md w-full shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-4">Emergency SOS Activated</h2>
              <p className="text-white/90 mb-6">
                Emergency services have been notified. Help is on the way.
              </p>
              <div className="space-y-3 mb-6">
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-white font-semibold">National Emergency: 112</p>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-white font-semibold">Women Helpline: 181</p>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-white font-semibold">Child Helpline: 1098</p>
                </div>
              </div>
              <Button
                onClick={() => setShowSOS(false)}
                className="w-full bg-white text-red-600 hover:bg-gray-100 font-bold"
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="min-h-screen">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-black/40 backdrop-blur-md border-t border-white/10 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-gray-400 text-sm">
              © 2024 Open Justice. Free Legal Aid for Every Citizen of India.
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <span className="text-orange-400 font-bold">सत्यमेव जयते</span>
              <span className="text-white">•</span>
              <span className="text-green-400 font-bold">Truth Alone Triumphs</span>
            </div>
          </div>
        </footer>
      </div>
    </PasswordProtectionWrapper>
  );
}