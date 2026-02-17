using TaskManager.API.Models;

namespace TaskManager.API.Data
{
    public interface ITaskRepository : IRepository<TaskItem>
    {
        Task<TaskItem?> GetTaskWithDetailsAsync(int id);
        Task<IEnumerable<TaskItem>> GetTasksByUserAsync(int userId);
        Task<IEnumerable<TaskItem>> GetTasksByStatusAsync(TaskStatus status);
        Task<IEnumerable<TaskItem>> GetOverdueTasksAsync();
        Task<IEnumerable<TaskItem>> GetTasksByPriorityAsync(TaskPriority priority);
        Task<IEnumerable<TaskItem>> GetSubTasksAsync(int parentTaskId);
        Task<TaskStatistics> GetTaskStatisticsAsync(int? userId = null);
        Task<IEnumerable<TaskItem>> SearchTasksAsync(string searchTerm, int? userId = null);
    }

    public class TaskStatistics
    {
        public int TotalTasks { get; set; }
        public int CompletedTasks { get; set; }
        public int InProgressTasks { get; set; }
        public int OverdueTasks { get; set; }
        public double CompletionRate { get; set; }
        public Dictionary<TaskPriority, int> TasksByPriority { get; set; } = new();
    }
}
