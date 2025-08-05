import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Goal, Material } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { X, Plus, Edit, Trash2, BookOpen, Play, FileText, Code, File, RotateCcw } from "lucide-react";
import { format, differenceInDays } from "date-fns";

interface GoalDetailsModalProps {
  goal: Goal;
  isOpen: boolean;
  onClose: () => void;
}

export default function GoalDetailsModal({ goal, isOpen, onClose }: GoalDetailsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMaterial, setNewMaterial] = useState({ title: "", type: "book", url: "" });
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);

  const { data: materials = [], isLoading: materialsLoading } = useQuery<Material[]>({
    queryKey: ["/api/goals", goal.id, "materials"],
    enabled: isOpen,
  });

  const addMaterialMutation = useMutation({
    mutationFn: async (materialData: any) => {
      const response = await apiRequest("POST", "/api/materials", {
        ...materialData,
        goalId: goal.id,
        status: "not_started",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goal.id, "materials"] });
      setNewMaterial({ title: "", type: "book", url: "" });
      setIsAddingMaterial(false);
      toast({
        title: "Material added",
        description: "Study material has been added to your goal.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add material. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMaterialMutation = useMutation({
    mutationFn: async (materialId: string) => {
      await apiRequest("DELETE", `/api/materials/${materialId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goal.id, "materials"] });
      toast({
        title: "Material deleted",
        description: "Study material has been removed from your goal.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete material. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMaterialStatusMutation = useMutation({
    mutationFn: async ({ materialId, status }: { materialId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/materials/${materialId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goal.id, "materials"] });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/goals/${goal.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onClose();
      toast({
        title: "Goal deleted",
        description: "Your learning goal has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete goal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-secondary text-white";
      case "in_progress":
        return "bg-primary text-white";
      default:
        return "bg-slate-400 text-white";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      default:
        return "Not Started";
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "video":
        return Play;
      case "article":
        return FileText;
      case "practice":
        return Code;
      case "documentation":
        return File;
      default:
        return BookOpen;
    }
  };

  const getMaterialIconColor = (type: string) => {
    switch (type) {
      case "video":
        return "text-red-600";
      case "article":
        return "text-green-600";
      case "practice":
        return "text-purple-600";
      case "documentation":
        return "text-blue-600";
      default:
        return "text-primary";
    }
  };

  const getMaterialBgColor = (type: string) => {
    switch (type) {
      case "video":
        return "bg-red-100";
      case "article":
        return "bg-green-100";
      case "practice":
        return "bg-purple-100";
      case "documentation":
        return "bg-blue-100";
      default:
        return "bg-blue-100";
    }
  };

  const daysLeft = differenceInDays(new Date(goal.endDate), new Date());
  const daysElapsed = differenceInDays(new Date(), new Date(goal.startDate));
  const avgDaily = daysElapsed > 0 ? (goal.progress * 0.5).toFixed(1) : "0";

  const handleAddMaterial = () => {
    if (!newMaterial.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a material name.",
        variant: "destructive",
      });
      return;
    }
    addMaterialMutation.mutate(newMaterial);
  };

  const handleDeleteGoal = () => {
    if (window.confirm("Are you sure you want to delete this goal? This action cannot be undone and will also delete all associated materials.")) {
      deleteGoalMutation.mutate();
    }
  };

  const generateStudyPlan = () => {
    const totalDays = differenceInDays(new Date(goal.endDate), new Date(goal.startDate));
    const weeksRemaining = Math.ceil(daysLeft / 7);
    const completedMaterials = materials.filter(m => m.status === "completed").length;
    const totalMaterials = materials.length;
    
    if (totalMaterials === 0) {
      return [{
        title: "Week 1-2: Getting Started",
        tasks: [
          "• Add study materials to your goal",
          "• Set up your study schedule",
          "• Begin with foundational concepts",
        ]
      }];
    }

    const materialsPerWeek = Math.ceil((totalMaterials - completedMaterials) / Math.max(weeksRemaining, 1));
    
    return [
      {
        title: `Week 1-${Math.ceil(weeksRemaining * 0.4)}: Foundation`,
        tasks: [
          `• Complete ${materialsPerWeek} study materials`,
          `• Focus on ${materials.filter(m => m.type === "documentation" || m.type === "book")[0]?.title || "foundational concepts"}`,
          `• Daily practice: ${goal.studyHoursPerWeek.split("-")[0] || "1"} hour${goal.studyHoursPerWeek.includes("5-10") ? "" : "s"}`,
        ]
      },
      {
        title: `Week ${Math.ceil(weeksRemaining * 0.4) + 1}-${Math.ceil(weeksRemaining * 0.7)}: Development`,
        tasks: [
          `• Continue with ${materialsPerWeek} materials`,
          `• Start ${materials.filter(m => m.type === "video")[0]?.title || "video courses"}`,
          `• Daily practice: ${goal.studyHoursPerWeek.includes("10-15") ? "1.5" : goal.studyHoursPerWeek.includes("15-20") ? "2" : "2.5"} hours`,
        ]
      },
      {
        title: `Week ${Math.ceil(weeksRemaining * 0.7) + 1}-${weeksRemaining}: Mastery`,
        tasks: [
          `• Complete remaining materials`,
          `• Focus on ${materials.filter(m => m.type === "practice")[0]?.title || "practical projects"}`,
          `• Daily practice: ${goal.studyHoursPerWeek.includes("5-10") ? "2" : "3"} hours`,
        ]
      }
    ].slice(0, Math.max(weeksRemaining, 1));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{goal.title}</h2>
              <p className="text-slate-600 text-sm mt-1">{goal.description}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-6">
          {/* Left Panel - Goal Info */}
          <div className="w-1/3 space-y-6">
            {/* Progress Section */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Progress</h3>
              <div className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-3">
                  <div className="w-24 h-24 rounded-full border-8 border-slate-200 flex items-center justify-center relative">
                    <div
                      className="absolute inset-0 rounded-full border-8 border-primary border-t-transparent animate-pulse"
                      style={{
                        background: `conic-gradient(hsl(217, 91%, 60%) ${goal.progress * 3.6}deg, transparent 0deg)`
                      }}
                    />
                    <span className="text-2xl font-bold text-slate-900 relative z-10">
                      {goal.progress}%
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600">Goal Completion</p>
              </div>
            </div>

            {/* Timeline Info */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Started:</span>
                  <span className="text-sm font-medium text-slate-900">
                    {format(new Date(goal.startDate), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Target End:</span>
                  <span className="text-sm font-medium text-slate-900">
                    {format(new Date(goal.endDate), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Days Left:</span>
                  <span className="text-sm font-medium text-slate-900">
                    {daysLeft > 0 ? `${daysLeft} days` : "Overdue"}
                  </span>
                </div>
              </div>
            </div>

            {/* Study Stats */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Study Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Hours/Week:</span>
                  <span className="text-sm font-medium text-slate-900">{goal.studyHoursPerWeek}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Materials:</span>
                  <span className="text-sm font-medium text-slate-900">{materials.length} items</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Avg. Daily:</span>
                  <span className="text-sm font-medium text-slate-900">{avgDaily}h</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Materials & Study Plan */}
          <div className="flex-1">
            <Tabs defaultValue="materials" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="materials">Study Materials</TabsTrigger>
                <TabsTrigger value="plan">Study Plan</TabsTrigger>
              </TabsList>

              <TabsContent value="materials" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">Study Materials</h3>
                  <Button
                    onClick={() => setIsAddingMaterial(true)}
                    className="bg-primary hover:bg-blue-600"
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Material
                  </Button>
                </div>

                {isAddingMaterial && (
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                    <Input
                      placeholder="Material name or URL"
                      value={newMaterial.title}
                      onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                    />
                    <div className="flex items-center space-x-2">
                      <Select
                        value={newMaterial.type}
                        onValueChange={(value) => setNewMaterial({ ...newMaterial, type: value })}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="book">Book</SelectItem>
                          <SelectItem value="video">Video Course</SelectItem>
                          <SelectItem value="article">Article</SelectItem>
                          <SelectItem value="practice">Practice</SelectItem>
                          <SelectItem value="documentation">Documentation</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="URL (optional)"
                        value={newMaterial.url}
                        onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsAddingMaterial(false);
                          setNewMaterial({ title: "", type: "book", url: "" });
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddMaterial}
                        disabled={addMaterialMutation.isPending}
                        size="sm"
                        className="bg-primary hover:bg-blue-600"
                      >
                        {addMaterialMutation.isPending ? "Adding..." : "Add"}
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {materialsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-200 animate-pulse">
                          <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : materials.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                      <h3 className="text-lg font-medium text-slate-900 mb-2">No study materials yet</h3>
                      <p className="text-slate-600 mb-4">Add some study materials to get started with your learning goal.</p>
                      <Button
                        onClick={() => setIsAddingMaterial(true)}
                        className="bg-primary hover:bg-blue-600"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Your First Material
                      </Button>
                    </div>
                  ) : (
                    materials.map((material) => {
                      const Icon = getMaterialIcon(material.type);
                      return (
                        <div key={material.id} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                          <div className="flex-shrink-0">
                            <div className={`w-10 h-10 ${getMaterialBgColor(material.type)} rounded-lg flex items-center justify-center`}>
                              <Icon className={`${getMaterialIconColor(material.type)} w-4 h-4`} />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-slate-900 truncate">{material.title}</h4>
                            <p className="text-xs text-slate-600 mt-1 capitalize">{material.type}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={material.status}
                              onValueChange={(status) => 
                                updateMaterialStatusMutation.mutate({ 
                                  materialId: material.id, 
                                  status 
                                })
                              }
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="not_started">Not Started</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteMaterialMutation.mutate(material.id)}
                              disabled={deleteMaterialMutation.isPending}
                              className="text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>

              <TabsContent value="plan" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">Generated Study Plan</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast({
                        title: "Study plan updated",
                        description: "Your study plan has been regenerated based on current progress.",
                      });
                    }}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Regenerate Plan
                  </Button>
                </div>

                <div className="space-y-4">
                  {generateStudyPlan().map((week, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        index === 0 
                          ? "bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20" 
                          : index === 1
                          ? "bg-gradient-to-r from-secondary/5 to-primary/5 border-secondary/20"
                          : "bg-gradient-to-r from-accent/5 to-secondary/5 border-accent/20"
                      }`}
                    >
                      <h4 className="font-medium text-slate-900 mb-2">{week.title}</h4>
                      <ul className="text-sm text-slate-600 space-y-1">
                        {week.tasks.map((task, taskIndex) => (
                          <li key={taskIndex}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <div className="flex items-center space-x-3">
            <Button variant="outline" disabled>
              Edit Goal
            </Button>
            <Button
              variant="outline"
              onClick={handleDeleteGoal}
              disabled={deleteGoalMutation.isPending}
              className="text-red-600 border-red-300 hover:bg-red-50"
            >
              {deleteGoalMutation.isPending ? "Deleting..." : "Delete Goal"}
            </Button>
          </div>
          <Button onClick={onClose} className="bg-primary hover:bg-blue-600">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
