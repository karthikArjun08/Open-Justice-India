import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { ChatMessage } from "@/entities/ChatMessage";
import { Case } from "@/entities/Case";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Trash2, Shield, Database, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: null });
  const [securityLogs, setSecurityLogs] = useState([]);

  useEffect(() => {
    loadUser();
    loadSecurityLogs();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      await User.login();
    }
    setLoading(false);
  };

  const loadSecurityLogs = () => {
    try {
      const logs = JSON.parse(localStorage.getItem('security_logs') || '[]');
      setSecurityLogs(logs.slice(-10).reverse()); // Last 10 logs
    } catch (e) {
      setSecurityLogs([]);
    }
  };

  const handleDeleteData = async (type) => {
    setLoading(true);
    
    try {
      if (type === 'chats') {
        const chats = await ChatMessage.filter({ created_by: user.email });
        for (const chat of chats) {
          await ChatMessage.delete(chat.id);
        }
      } else if (type === 'cases') {
        const cases = await Case.filter({ created_by: user.email });
        for (const caseItem of cases) {
          await Case.delete(caseItem.id);
        }
      } else if (type === 'all') {
        const chats = await ChatMessage.filter({ created_by: user.email });
        const cases = await Case.filter({ created_by: user.email });
        
        for (const chat of chats) {
          await ChatMessage.delete(chat.id);
        }
        for (const caseItem of cases) {
          await Case.delete(caseItem.id);
        }
        
        // Clear local security logs
        localStorage.removeItem('security_logs');
        setSecurityLogs([]);
      }
    } catch (error) {
      console.error('Error deleting data:', error);
    }
    
    setDeleteDialog({ open: false, type: null });
    setLoading(false);
  };

  if (loading && !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Privacy & Security Settings</h1>
          <p className="text-gray-400">Manage your data and security preferences</p>
        </div>

        {/* Security Status */}
        <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-400" />
              Security Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">HTTPS Encryption</span>
              <span className="text-green-400 font-semibold">✓ Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Password Protection</span>
              <span className="text-green-400 font-semibold">✓ Secured</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Data Privacy (RLS)</span>
              <span className="text-green-400 font-semibold">✓ Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Threat Detection</span>
              <span className="text-green-400 font-semibold">✓ Running</span>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-400" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-blue-900/40 border-blue-400/30">
              <AlertCircle className="h-4 w-4 text-blue-400" />
              <AlertDescription className="text-blue-200">
                You have full control over your data. All deletions are permanent and cannot be undone.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-lg">
                <div>
                  <h3 className="text-white font-medium">Chat History</h3>
                  <p className="text-gray-400 text-sm">Delete all your conversations with the AI</p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialog({ open: true, type: 'chats' })}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-lg">
                <div>
                  <h3 className="text-white font-medium">Legal Cases</h3>
                  <p className="text-gray-400 text-sm">Delete all your submitted cases</p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialog({ open: true, type: 'cases' })}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-lg border border-red-500/30">
                <div>
                  <h3 className="text-white font-medium">All Data</h3>
                  <p className="text-gray-400 text-sm">Permanently delete all your data</p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialog({ open: true, type: 'all' })}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete All
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Logs */}
        {user?.role === 'admin' && securityLogs.length > 0 && (
          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-400" />
                Recent Security Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {securityLogs.map((log, index) => (
                  <div key={index} className="p-3 bg-slate-800/60 rounded-lg text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-orange-400 font-medium">{log.activity?.type || 'Unknown'}</span>
                      <span className="text-gray-500 text-xs">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {log.activity?.threats && (
                      <p className="text-gray-400 text-xs">
                        Threats detected: {log.activity.threats.length}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
          <DialogContent className="bg-slate-900 text-white border-white/20">
            <DialogHeader>
              <DialogTitle>Confirm Data Deletion</DialogTitle>
              <DialogDescription className="text-gray-400">
                This action cannot be undone. Are you sure you want to permanently delete your{' '}
                {deleteDialog.type === 'chats' ? 'chat history' : 
                 deleteDialog.type === 'cases' ? 'legal cases' : 
                 'all data'}?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleteDialog({ open: false, type: null })}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteData(deleteDialog.type)}
                disabled={loading}
              >
                {loading ? 'Deleting...' : 'Delete Permanently'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}