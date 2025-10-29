import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/entities/User";
import { Case } from "@/entities/Case";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, ExternalLink, Calendar, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

export default function MyCases() {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewCaseDialog, setShowNewCaseDialog] = useState(false);
  const [newCase, setNewCase] = useState({
    case_type: "",
    description: "",
    priority: "medium",
    status: "submitted"
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await User.me();
        const userCases = await Case.filter({ created_by: currentUser.email }, "-created_date");
        setCases(userCases);
      } catch (error) {
        navigate(createPageUrl("Home"));
      }
      setLoading(false);
    };

    checkAuth();
  }, [navigate]);

  const handleCreateCase = async () => {
    if (!newCase.case_type || !newCase.description) return;

    await Case.create(newCase);
    setShowNewCaseDialog(false);
    setNewCase({ case_type: "", description: "", priority: "medium", status: "submitted" });
    
    const user = await User.me();
    const userCases = await Case.filter({ created_by: user.email }, "-created_date");
    setCases(userCases);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "emergency": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "submitted": return "bg-blue-500";
      case "under_review": return "bg-yellow-500";
      case "resolved": return "bg-green-500";
      case "closed": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Cases</h1>
            <p className="text-gray-400">Track your submitted legal cases and complaints</p>
          </div>
          <Button
            onClick={() => setShowNewCaseDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            Submit New Case
          </Button>
        </div>

        {/* Cases Grid */}
        {cases.length === 0 ? (
          <Card className="bg-slate-900/60 backdrop-blur-xl border-white/10">
            <CardContent className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Cases Yet</h3>
              <p className="text-gray-400 mb-6">
                You haven't submitted any cases. Start by creating your first case.
              </p>
              <Button
                onClick={() => setShowNewCaseDialog(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Submit Your First Case
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {cases.map((caseItem) => (
              <Card
                key={caseItem.id}
                className="bg-slate-900/60 backdrop-blur-xl border-white/10 hover:border-white/30 transition-all"
              >
                <CardHeader>
                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-white text-xl mb-2">
                        {caseItem.case_type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge className={getPriorityColor(caseItem.priority)}>
                          {caseItem.priority} Priority
                        </Badge>
                        <Badge className={getStatusColor(caseItem.status)}>
                          {caseItem.status?.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(caseItem.created_date), "MMM d, yyyy")}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-2">Description</h4>
                    <p className="text-gray-300">{caseItem.description}</p>
                  </div>
                  
                  {caseItem.portal_link && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Official Portal</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(caseItem.portal_link, "_blank")}
                        className="text-blue-400 border-blue-400/50 hover:bg-blue-400/10"
                      >
                        View Complaint Portal
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  )}

                  {caseItem.notes && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Notes</h4>
                      <p className="text-gray-300 text-sm">{caseItem.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* New Case Dialog */}
        <Dialog open={showNewCaseDialog} onOpenChange={setShowNewCaseDialog}>
          <DialogContent className="bg-slate-900 text-white border-white/20">
            <DialogHeader>
              <DialogTitle>Submit New Case</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Case Type</Label>
                <Select
                  value={newCase.case_type}
                  onValueChange={(value) => setNewCase({ ...newCase, case_type: value })}
                >
                  <SelectTrigger className="bg-slate-800 border-white/20">
                    <SelectValue placeholder="Select case type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="crime">Crime</SelectItem>
                    <SelectItem value="abuse">Abuse</SelectItem>
                    <SelectItem value="workplace_harassment">Workplace Harassment</SelectItem>
                    <SelectItem value="property_dispute">Property Dispute</SelectItem>
                    <SelectItem value="cybercrime">Cybercrime</SelectItem>
                    <SelectItem value="domestic_violence">Domestic Violence</SelectItem>
                    <SelectItem value="consumer_rights">Consumer Rights</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={newCase.description}
                  onChange={(e) => setNewCase({ ...newCase, description: e.target.value })}
                  placeholder="Describe your case in detail..."
                  className="bg-slate-800 border-white/20 text-white min-h-32"
                />
              </div>

              <div>
                <Label>Priority</Label>
                <Select
                  value={newCase.priority}
                  onValueChange={(value) => setNewCase({ ...newCase, priority: value })}
                >
                  <SelectTrigger className="bg-slate-800 border-white/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowNewCaseDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateCase}
                  disabled={!newCase.case_type || !newCase.description}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Submit Case
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}