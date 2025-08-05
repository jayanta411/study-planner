import { GraduationCap, Target, Calendar, TrendingUp, BookOpen, Plus } from "lucide-react";

interface SidebarProps {
  onNewGoal: () => void;
}

export default function Sidebar({ onNewGoal }: SidebarProps) {
  return (
    <div className="w-64 bg-white shadow-lg border-r border-slate-200 flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="text-white w-4 h-4" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">StudyPlanner</h1>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        <a
          href="#"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white font-medium"
        >
          <Target className="w-4 h-4" />
          <span>Learning Goals</span>
        </a>
        <a
          href="#"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          <span>Study Calendar</span>
        </a>
        <a
          href="#"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <TrendingUp className="w-4 h-4" />
          <span>Progress Tracking</span>
        </a>
        <a
          href="#"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <BookOpen className="w-4 h-4" />
          <span>Study Materials</span>
        </a>
      </nav>

      {/* Quick Actions */}
      <div className="p-4 border-t border-slate-200">
        <button
          onClick={onNewGoal}
          className="w-full bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>
    </div>
  );
}
