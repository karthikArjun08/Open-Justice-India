import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import PasswordSetup from "@/pages/PasswordSetup";
import PasswordLogin from "@/pages/PasswordLogin";

export default function PasswordProtectionWrapper({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false);
  const [needsPasswordLogin, setNeedsPasswordLogin] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Check if user is inactive
      if (currentUser.is_active === false) {
        alert("Your account has been deactivated. Please contact support.");
        await base44.auth.logout();
        return;
      }

      // Check if password reset is required
      if (currentUser.password_reset_required) {
        setNeedsPasswordSetup(true);
        setLoading(false);
        return;
      }

      // Check if user has set up password
      if (!currentUser.app_password) {
        setNeedsPasswordSetup(true);
        setLoading(false);
        return;
      }

      // Check if already authenticated in this session
      const isAuthenticated = sessionStorage.getItem('app_authenticated');
      
      if (isAuthenticated === 'true') {
        setLoading(false);
        return;
      }

      // Need password login
      setNeedsPasswordLogin(true);
      setLoading(false);

    } catch (error) {
      console.error('Auth check error:', error);
      await base44.auth.redirectToLogin();
    }
  };

  const handlePasswordSet = () => {
    setNeedsPasswordSetup(false);
    setNeedsPasswordLogin(false);
    setLoading(false);
  };

  const handlePasswordVerified = () => {
    setNeedsPasswordLogin(false);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (needsPasswordSetup) {
    return <PasswordSetup onPasswordSet={handlePasswordSet} />;
  }

  if (needsPasswordLogin) {
    return <PasswordLogin user={user} onPasswordVerified={handlePasswordVerified} />;
  }

  return <>{children}</>;
}