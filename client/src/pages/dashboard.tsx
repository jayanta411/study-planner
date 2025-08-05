import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Goal } from "@shared/schema";
import Sidebar from "@/components/sidebar";
import StatsOverview from "@/components/stats-overview";
import GoalCard from "@/components/goal-card";
import NewGoalModal from "@/components/new-goal-modal";
import GoalDetailsModal from "@/components/goal-details-modal";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

export default function Dashboard() {
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isNewGoalModalOpen, setIsNewGoalModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: goals = [], isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const filteredGoals = goals.filter(goal => {
    const matchesSearch = goal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         goal.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || goal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewGoalDetails = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsDetailsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <div className="w-64 bg-white shadow-lg border-r border-slate-200 flex flex-col animate-pulse">
          <div className="p-6 border-b border-slate-200">
            <div className="h-8 bg-slate-200 rounded"></div>
          </div>
          <div className="flex-1 p-4 space-y-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-10 bg-slate-200 rounded"></div>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-20 bg-white border-b border-slate-200 animate-pulse">
            <div className="p-6">
              <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            </div>
          </div>
          <div className="flex-1 p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar onNewGoal={() => setIsNewGoalModalOpen(true)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Learning Goals</h2>
              <p className="text-slate-600 mt-1">Manage your study objectives and timelines</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search goals..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-64"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              </div>
              {/* Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Goals</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="not_started">Not Started</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <StatsOverview />
          
          {/* Goals Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredGoals.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16">
                <div className="text-slate-400 text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No learning goals found</h3>
                <p className="text-slate-600 text-center mb-6">
                  {searchQuery || statusFilter !== "all" 
                    ? "No goals match your current search or filter criteria."
                    : "Get started by creating your first learning goal to organize your study journey."
                  }
                </p>
                {(!searchQuery && statusFilter === "all") && (
                  <button
                    onClick={() => setIsNewGoalModalOpen(true)}
                    className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Create Your First Goal
                  </button>
                )}
              </div>
            ) : (
              filteredGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onViewDetails={() => handleViewGoalDetails(goal)}
                />
              ))
            )}
          </div>
        </main>
      </div>

      <NewGoalModal 
        isOpen={isNewGoalModalOpen}
        onClose={() => setIsNewGoalModalOpen(false)}
      />
      
      {selectedGoal && (
        <GoalDetailsModal
          goal={selectedGoal}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedGoal(null);
          }}
        />
      )}
    </div>
  );
}
