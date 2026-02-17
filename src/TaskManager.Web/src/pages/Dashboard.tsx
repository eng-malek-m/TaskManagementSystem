import React from 'react';
import { Link } from 'react-router-dom';
import { useTaskStatistics, useTasks } from '@/services/hooks';
import { TaskStatus, TaskPriority } from '@/types';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';

export const Dashboard: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useTaskStatistics();
  const { data: recentTasks, isLoading: tasksLoading } = useTasks({ 
    status: TaskStatus.ToDo,
  });

  const isLoading = statsLoading || tasksLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Tasks',
      value: stats?.totalTasks || 0,
      icon: CheckCircle2,
      color: 'bg-blue-500',
      trend: '+12%',
    },
    {
      title: 'In Progress',
      value: stats?.inProgressTasks || 0,
      icon: Clock,
      color: 'bg-yellow-500',
      trend: '+5%',
    },
    {
      title: 'Overdue',
      value: stats?.overdueTasks || 0,
      icon: AlertCircle,
      color: 'bg-red-500',
      trend: '-8%',
    },
    {
      title: 'Completion Rate',
      value: `${Math.round(stats?.completionRate || 0)}%`,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: '+15%',
    },
  ];

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.Critical: return 'bg-red-100 text-red-800';
      case TaskPriority.High: return 'bg-orange-100 text-orange-800';
      case TaskPriority.Medium: return 'bg-yellow-100 text-yellow-800';
      case TaskPriority.Low: return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.Done: return 'bg-green-100 text-green-800';
      case TaskStatus.InProgress: return 'bg-blue-100 text-blue-800';
      case TaskStatus.InReview: return 'bg-purple-100 text-purple-800';
      case TaskStatus.ToDo: return 'bg-gray-100 text-gray-800';
      case TaskStatus.Cancelled: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={`font-medium ${stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.trend}
                </span>
                <span className="text-gray-500 ml-2">vs last week</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
              <Link 
                to="/tasks" 
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
              >
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {recentTasks?.slice(0, 5).map((task) => (
              <div key={task.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-1">{task.description}</p>
                    <div className="flex items-center mt-2 space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(task.priority)}`}>
                        {TaskPriority[task.priority]}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                        {TaskStatus[task.status]}
                      </span>
                    </div>
                  </div>
                  {task.dueDate && (
                    <span className="text-xs text-gray-500">
                      Due {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {(!recentTasks || recentTasks.length === 0) && (
              <div className="p-8 text-center text-gray-500">
                No tasks found. Create your first task!
              </div>
            )}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Tasks by Priority</h3>
          <div className="space-y-4">
            {stats?.tasksByPriority && Object.entries(stats.tasksByPriority).map(([priority, count]) => {
              const total = stats.totalTasks || 1;
              const percentage = (count / total) * 100;
              const colors: Record<string, string> = {
                'Critical': 'bg-red-500',
                'High': 'bg-orange-500',
                'Medium': 'bg-yellow-500',
                'Low': 'bg-green-500',
              };

              return (
                <div key={priority}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{priority}</span>
                    <span className="text-sm text-gray-500">{count} tasks ({Math.round(percentage)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${colors[priority] || 'bg-gray-500'} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
