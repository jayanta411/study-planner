import { Goal } from "@shared/schema";
import { Calendar, BookOpen, Edit, Trash2, Flag } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface GoalCardProps {
  goal: Goal;
  onViewDetails: () => void;
}

export default function GoalCard({ goal, onViewDetails }: GoalCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: materials = [] } = useQuery({
    queryKey: ["/api/goals", goal.id, "materials"],
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/goals/${goal.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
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
        return "bg-accent/10 text-accent";
      case "in_progress":
        return "bg-primary/10 text-primary";
      default:
        return "bg-slate-100 text-slate-600";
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

  const getProgressColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-accent";
      case "in_progress":
        return "bg-primary";
      default:
        return "bg-slate-400";
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this goal? This action cannot be undone.")) {
      deleteGoalMutation.mutate();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">{goal.title}</h3>
            <p className="text-slate-600 text-sm line-clamp-2">{goal.description}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-900">Progress</span>
            <span className="text-sm font-medium text-slate-900">{goal.progress}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 progress-bar ${getProgressColor(goal.status)}`}
              style={{ width: `${goal.progress}%` }}
            />
          </div>
        </div>

        {/* Timeline */}
        <div className="flex items-center justify-between text-sm text-slate-600 mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-3 h-3" />
            <span>{format(new Date(goal.startDate), "MMM d, yyyy")}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Flag className="w-3 h-3" />
            <span>{format(new Date(goal.endDate), "MMM d, yyyy")}</span>
          </div>
        </div>

        {/* Study Materials Count and Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <BookOpen className="w-3 h-3" />
            <span>{materials.length} materials</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(goal.status)}`}>
              {getStatusText(goal.status)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <button
          onClick={onViewDetails}
          className="text-primary font-medium text-sm hover:text-blue-600 transition-colors"
        >
          View Details
        </button>
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement edit functionality
            }}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <Edit className="w-3 h-3" />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteGoalMutation.isPending}
            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
