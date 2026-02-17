using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskManager.API.Models
{
    public enum TaskStatus
    {
        ToDo = 0,
        InProgress = 1,
        InReview = 2,
        Done = 3,
        Cancelled = 4
    }

    public enum TaskPriority
    {
        Low = 0,
        Medium = 1,
        High = 2,
        Critical = 3
    }

    public class TaskItem
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(2000)]
        public string? Description { get; set; }

        [Required]
        public TaskStatus Status { get; set; } = TaskStatus.ToDo;

        [Required]
        public TaskPriority Priority { get; set; } = TaskPriority.Medium;

        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Foreign Keys
        [ForeignKey("CreatedBy")]
        public int CreatedById { get; set; }
        public virtual User CreatedBy { get; set; } = null!;

        [ForeignKey("AssignedTo")]
        public int? AssignedToId { get; set; }
        public virtual User? AssignedTo { get; set; }

        // Self-referencing for subtasks
        public int? ParentTaskId { get; set; }
        public virtual TaskItem? ParentTask { get; set; }
        public virtual ICollection<TaskItem> SubTasks { get; set; } = new List<TaskItem>();

        // Tags support (JSON stored in DB)
        public string? Tags { get; set; }

        // Estimated hours
        public decimal? EstimatedHours { get; set; }
        public decimal? ActualHours { get; set; }
    }
}
