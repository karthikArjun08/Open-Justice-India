import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Lock, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";

export default function PasswordLogin({ user, onPasswordVerified }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  const decryptPassword = (encrypted) => {
    try {
      return atob(encrypted).split('').reverse().join('');
    } catch (e) {
      return null;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Please enter your password");
      return;
    }

    setLoading(true);

    try {
      const storedPassword = decryptPassword(user.app_password);
      
      if (storedPassword === password) {
        sessionStorage.setItem('app_authenticated', 'true');
        
        if (onPasswordVerified) {
          onPasswordVerified();
        }
      } else {
        setAttempts(prev => prev + 1);
        setError("Incorrect password. Please try again.");
        setPassword("");
        
        if (attempts >= 2) {
          setError("Multiple failed attempts. Please use 'Forgot Password?' if you need help.");
        }
      }
    } catch (error) {
      console.error('Error verifying password:', error);
      setError("Failed to verify password. Please try again.");
    }

    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (confirm("Reset your password? You'll need to set a new one.")) {
      try {
        await base44.auth.updateMe({
          app_password: null,
          password_reset_required: true
        });
        
        sessionStorage.removeItem('app_authenticated');
        window.location.reload();
      } catch (error) {
        console.error('Error resetting password:', error);
        alert("Failed to reset password. Please contact support.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <Card className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border-white/10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-4 rounded-full">
              <Lock className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            Welcome Back, {user.app_username || user.full_name}
          </CardTitle>
          <p className="text-gray-400 mt-2">
            Enter your app password to continue
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="password" className="text-gray-300">Password</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-10 pr-10 bg-slate-800/60 border-white/20 text-white placeholder:text-gray-500"
                  disabled={loading}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/40 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-red-200 text-sm">{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-6"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Verifying...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="w-5 h-5" />
                  Login
                </span>
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm text-blue-400 hover:text-blue-300 underline"
              >
                Forgot Password?
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">Logged in as <span className="text-white">{user.email}</span></p>
            <button
              onClick={() => base44.auth.logout()}
              className="text-sm text-red-400 hover:text-red-300 mt-2"
            >
              Logout
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}