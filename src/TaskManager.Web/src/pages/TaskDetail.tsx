import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTask, useUpdateTask, useDeleteTask } from '@/services/hooks';
import { TaskStatus, TaskPriority } from '@/types';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  User, 
  Tag, 
  Trash2, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const taskId = parseInt(id || '0');

  const { data: task, isLoading } = useTask(taskId);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const [isEditing, setIsEditing] = useState(false);

  const handleStatusChange = async (newStatus: TaskStatus) => {
    await updateMutation.mutateAsync({
      id: taskId,
      data: { status: newStatus },
    });
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteMutation.mutateAsync(taskId);
      navigate('/tasks');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Task not found</p>
        <button
          onClick={() => navigate('/tasks')}
          className="mt-4 text-blue-600 hover:text-blue-700"
        >
          Back to tasks
        </button>
      </div>
    );
  }

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.Done: return 'bg-green-100 text-green-800';
      case TaskStatus.InProgress: return 'bg-blue-100 text-blue-800';
      case TaskStatus.InReview: return 'bg-purple-100 text-purple-800';
      case TaskStatus.ToDo: return 'bg-gray-100 text-gray-800';
      case TaskStatus.Cancelled: return 'bg-red-100 text-red-800';
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.Critical: return 'bg-red-100 text-red-800';
      case TaskPriority.High: return 'bg-orange-100 text-orange-800';
      case TaskPriority.Medium: return 'bg-yellow-100 text-yellow-800';
      case TaskPriority.Low: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/tasks')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to tasks
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                  {TaskStatus[task.status]}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {TaskPriority[task.priority]} Priority
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
            </div>
            <div className="flex items-center space-x-2">
              {task.status !== TaskStatus.Done && (
                <button
                  onClick={() => handleStatusChange(TaskStatus.Done)}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark Complete
                </button>
              )}
              <button
                onClick={handleDelete}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {task.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
              <p className="text-gray-900 whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-500">Due Date</p>
                <p className="text-gray-900">
                  {task.dueDate 
                    ? format(new Date(task.dueDate), 'MMMM d, yyyy')
                    : 'No due date'
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <User className="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-500">Assigned To</p>
                <p className="text-gray-900">{task.assignedTo?.fullName || 'Unassigned'}</p>
              </div>
            </div>

            <div className="flex items-center">
              <Clock className="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-500">Created</p>
                <p className="text-gray-900">{format(new Date(task.createdAt), 'MMMM d, yyyy')}</p>
              </div>
            </div>
          </div>

          {task.tags && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {task.tags.split(',').map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(task.estimatedHours || task.actualHours) && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-3">Time Tracking</h3>
              <div className="grid grid-cols-2 gap-4">
                {task.estimatedHours && (
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{task.estimatedHours}h</p>
                    <p className="text-sm text-gray-500">Estimated</p>
                  </div>
                )}
                {task.actualHours && (
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{task.actualHours}h</p>
                    <p className="text-sm text-gray-500">Actual</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {task.isOverdue && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
              <p className="text-red-800 font-medium">This task is overdue!</p>
            </div>
          )}

          {/* Status Update Buttons */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Update Status</h3>
            <div className="flex flex-wrap gap-2">
              {Object.values(TaskStatus).filter(v => typeof v === 'number').map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status as TaskStatus)}
                  disabled={task.status === status}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    task.status === status
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {TaskStatus[status as number]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
