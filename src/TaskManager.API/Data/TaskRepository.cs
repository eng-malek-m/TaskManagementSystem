using Microsoft.EntityFrameworkCore;
using TaskManager.API.Models;

namespace TaskManager.API.Data
{
    public class TaskRepository : Repository<TaskItem>, ITaskRepository
    {
        public TaskRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<TaskItem?> GetTaskWithDetailsAsync(int id)
        {
            return await _context.Tasks
                .Include(t => t.CreatedBy)
                .Include(t => t.AssignedTo)
                .Include(t => t.SubTasks)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<IEnumerable<TaskItem>> GetTasksByUserAsync(int userId)
        {
            return await _context.Tasks
                .Where(t => t.AssignedToId == userId || t.CreatedById == userId)
                .Include(t => t.AssignedTo)
                .OrderByDescending(t => t.Priority)
                .ThenBy(t => t.DueDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskItem>> GetTasksByStatusAsync(TaskStatus status)
        {
            return await _context.Tasks
                .Where(t => t.Status == status)
                .Include(t => t.AssignedTo)
                .OrderByDescending(t => t.Priority)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskItem>> GetOverdueTasksAsync()
        {
            var now = DateTime.UtcNow;
            return await _context.Tasks
                .Where(t => t.DueDate < now && t.Status != TaskStatus.Done && t.Status != TaskStatus.Cancelled)
                .Include(t => t.AssignedTo)
                .OrderBy(t => t.DueDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskItem>> GetTasksByPriorityAsync(TaskPriority priority)
        {
            return await _context.Tasks
                .Where(t => t.Priority == priority && t.Status != TaskStatus.Done)
                .Include(t => t.AssignedTo)
                .OrderBy(t => t.DueDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskItem>> GetSubTasksAsync(int parentTaskId)
        {
            return await _context.Tasks
                .Where(t => t.ParentTaskId == parentTaskId)
                .OrderBy(t => t.CreatedAt)
                .ToListAsync();
        }

        public async Task<TaskStatistics> GetTaskStatisticsAsync(int? userId = null)
        {
            var query = _context.Tasks.AsQueryable();

            if (userId.HasValue)
            {
                query = query.Where(t => t.AssignedToId == userId || t.CreatedById == userId);
            }

            var total = await query.CountAsync();
            var completed = await query.CountAsync(t => t.Status == TaskStatus.Done);
            var inProgress = await query.CountAsync(t => t.Status == TaskStatus.InProgress);

            var now = DateTime.UtcNow;
            var overdue = await query.CountAsync(t => 
                t.DueDate < now && 
                t.Status != TaskStatus.Done && 
                t.Status != TaskStatus.Cancelled);

            var priorityStats = await query
                .GroupBy(t => t.Priority)
                .Select(g => new { Priority = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.Priority, x => x.Count);

            return new TaskStatistics
            {
                TotalTasks = total,
                CompletedTasks = completed,
                InProgressTasks = inProgress,
                OverdueTasks = overdue,
                CompletionRate = total > 0 ? (double)completed / total * 100 : 0,
                TasksByPriority = priorityStats
            };
        }

        public async Task<IEnumerable<TaskItem>> SearchTasksAsync(string searchTerm, int? userId = null)
        {
            var query = _context.Tasks
                .Where(t => t.Title.Contains(searchTerm) || 
                           (t.Description != null && t.Description.Contains(searchTerm)));

            if (userId.HasValue)
            {
                query = query.Where(t => t.AssignedToId == userId || t.CreatedById == userId);
            }

            return await query
                .Include(t => t.AssignedTo)
                .OrderByDescending(t => t.Priority)
                .Take(50) // Limit results for performance
                .ToListAsync();
        }
    }
}
