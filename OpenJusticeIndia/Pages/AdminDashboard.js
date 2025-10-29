import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, RefreshCw, Lock, Unlock, Key, Search, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const ADMIN_EMAILS = ["openjustice.admin@gmail.com"]; // Add admin emails here
const ADMIN_PASSCODE = "OpenJustice2024"; // Change this to your secure passcode

export default function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
      
      if (!ADMIN_EMAILS.includes(user.email)) {
        setError("Access Denied: You are not authorized to view this page.");
        return;
      }

      // Check session passcode
      if (sessionStorage.getItem('admin_authenticated') === 'true') {
        setIsAuthenticated(true);
        loadUsers();
      }
    } catch (error) {
      await base44.auth.redirectToLogin();
    }
    setLoading(false);
  };

  const handlePasscodeSubmit = (e) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      sessionStorage.setItem('admin_authenticated', 'true');
      setIsAuthenticated(true);
      loadUsers();
    } else {
      alert("Incorrect admin passcode");
      setPasscode("");
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const allUsers = await base44.entities.User.list();
      setUsers(allUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    }
    setLoading(false);
  };

  const handleResetPassword = async (user) => {
    setSelectedUser(user);
    setShowResetDialog(true);
  };

  const confirmResetPassword = async () => {
    if (!selectedUser) return;

    try {
      await base44.entities.User.update(selectedUser.id, {
        app_password: null,
        password_reset_required: true
      });

      alert(`Password reset for ${selectedUser.email}. User will need to set a new password on next login.`);
      setShowResetDialog(false);
      setSelectedUser(null);
      loadUsers();
    } catch (error) {
      console.error('Error resetting password:', error);
      alert("Failed to reset password. Please try again.");
    }
  };

  const toggleUserStatus = async (user) => {
    try {
      await base44.entities.User.update(user.id, {
        is_active: !user.is_active
      });
      
      loadUsers();
    } catch (error) {
      console.error('Error toggling user status:', error);
      alert("Failed to update user status");
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.app_username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && !currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <Card className="w-full max-w-md bg-red-900/40 backdrop-blur-xl border-red-500/50">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
            <p className="text-red-200 mb-6">{error}</p>
            <Button onClick={() => window.history.back()} variant="outline">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <Card className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border-white/10">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-r from-orange-600 to-red-600 p-4 rounded-full">
                <Shield className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              Admin Access Control
            </CardTitle>
            <p className="text-gray-400 mt-2">
              Enter admin passcode to continue
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasscodeSubmit} className="space-y-4">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="pl-10 bg-slate-800/60 border-white/20 text-white placeholder:text-gray-500"
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              >
                Authenticate
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Shield className="w-10 h-10 text-orange-500" />
              Admin Dashboard
            </h1>
            <p className="text-gray-400">Manage user access and passwords</p>
          </div>
          <Button
            onClick={loadUsers}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-white mt-1">{users.length}</p>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active</p>
                  <p className="text-3xl font-bold text-green-400 mt-1">
                    {users.filter(u => u.is_active !== false).length}
                  </p>
                </div>
                <Unlock className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Inactive</p>
                  <p className="text-3xl font-bold text-red-400 mt-1">
                    {users.filter(u => u.is_active === false).length}
                  </p>
                </div>
                <Lock className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">With Password</p>
                  <p className="text-3xl font-bold text-orange-400 mt-1">
                    {users.filter(u => u.app_password).length}
                  </p>
                </div>
                <Key className="w-8 h-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10 mb-6">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users by email, name, or username..."
                className="pl-10 bg-slate-800/60 border-white/20 text-white placeholder:text-gray-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Users ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-gray-400 font-semibold p-4">User</th>
                    <th className="text-left text-gray-400 font-semibold p-4">Username</th>
                    <th className="text-left text-gray-400 font-semibold p-4">Role</th>
                    <th className="text-left text-gray-400 font-semibold p-4">Status</th>
                    <th className="text-left text-gray-400 font-semibold p-4">Password</th>
                    <th className="text-right text-gray-400 font-semibold p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4">
                        <div>
                          <p className="text-white font-medium">{user.full_name}</p>
                          <p className="text-gray-400 text-sm">{user.email}</p>
                        </div>
                      </td>
                      <td className="p-4 text-gray-300">
                        {user.app_username || <span className="text-gray-500">Not set</span>}
                      </td>
                      <td className="p-4">
                        <Badge className={user.role === 'admin' ? 'bg-orange-600' : 'bg-blue-600'}>
                          {user.role || 'user'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge className={user.is_active !== false ? 'bg-green-600' : 'bg-red-600'}>
                          {user.is_active !== false ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {user.app_password ? (
                          <Badge variant="outline" className="border-green-400/50 text-green-400">
                            Set
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-gray-400/50 text-gray-400">
                            None
                          </Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResetPassword(user)}
                            className="border-orange-400/50 text-orange-400 hover:bg-orange-400/10"
                          >
                            <Key className="w-4 h-4 mr-1" />
                            Reset
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleUserStatus(user)}
                            className={
                              user.is_active !== false
                                ? "border-red-400/50 text-red-400 hover:bg-red-400/10"
                                : "border-green-400/50 text-green-400 hover:bg-green-400/10"
                            }
                          >
                            {user.is_active !== false ? (
                              <>
                                <Lock className="w-4 h-4 mr-1" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <Unlock className="w-4 h-4 mr-1" />
                                Activate
                              </>
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Reset Password Dialog */}
        <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
          <DialogContent className="bg-slate-900 text-white border-white/20">
            <DialogHeader>
              <DialogTitle>Reset User Password</DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to reset the password for {selectedUser?.email}?
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-gray-300 text-sm">
                This will remove their current password and require them to set a new one on their next login.
              </p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowResetDialog(false);
                  setSelectedUser(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmResetPassword}
                className="bg-orange-600 hover:bg-orange-700"
              >
                Reset Password
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}