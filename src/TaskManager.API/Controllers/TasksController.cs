using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskManager.API.Data;
using TaskManager.API.Models;
using TaskManager.API.Models.DTOs;

namespace TaskManager.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<TasksController> _logger;

        public TasksController(IUnitOfWork unitOfWork, ILogger<TasksController> logger)
        {
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager,User")]
        [ProducesResponseType(typeof(IEnumerable<TaskDto>), StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetTasks([FromQuery] TaskFilterRequest? filter)
        {
            var userId = GetCurrentUserId();
            var userRole = GetCurrentUserRole();

            IEnumerable<Models.TaskItem> tasks;

            // Admin sees all tasks, others see only their tasks or assigned tasks
            if (userRole == "Admin")
            {
                tasks = await _unitOfWork.Tasks.GetAllAsync();
            }
            else
            {
                tasks = await _unitOfWork.Tasks.GetTasksByUserAsync(userId);
            }

            // Apply filters
            if (filter != null)
            {
                tasks = ApplyFilters(tasks, filter);
            }

            var taskDtos = tasks.Select(MapToTaskDto).ToList();
            return Ok(taskDtos);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Manager,User")]
        [ProducesResponseType(typeof(TaskDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<TaskDto>> GetTask(int id)
        {
            var task = await _unitOfWork.Tasks.GetTaskWithDetailsAsync(id);

            if (task == null)
            {
                return NotFound(new { message = $"Task with ID {id} not found" });
            }

            // Check if user has access to this task
            if (!HasAccessToTask(task))
            {
                return Forbid();
            }

            return Ok(MapToTaskDto(task));
        }

        [HttpGet("statistics")]
        [Authorize(Roles = "Admin,Manager")]
        [ProducesResponseType(typeof(TaskStatisticsDto), StatusCodes.Status200OK)]
        public async Task<ActionResult<TaskStatisticsDto>> GetStatistics()
        {
            var userId = GetCurrentUserId();
            var userRole = GetCurrentUserRole();

            // Admin sees all stats, Manager sees stats for their team (simplified for demo)
            var stats = await _unitOfWork.Tasks.GetTaskStatisticsAsync(userRole == "Admin" ? null : userId);

            var dto = new TaskStatisticsDto
            {
                TotalTasks = stats.TotalTasks,
                CompletedTasks = stats.CompletedTasks,
                InProgressTasks = stats.InProgressTasks,
                OverdueTasks = stats.OverdueTasks,
                CompletionRate = stats.CompletionRate,
                TasksByPriority = stats.TasksByPriority.ToDictionary(
                    x => x.Key.ToString(), 
                    x => x.Value),
                TasksByStatus = Enum.GetValues(typeof(TaskStatus))
                    .Cast<TaskStatus>()
                    .ToDictionary(
                        x => x.ToString(),
                        x => stats.TotalTasks > 0 ? 
                            (int)(stats.TotalTasks * (stats.CompletedTasks / (double)stats.TotalTasks)) : 0)
            };

            return Ok(dto);
        }

        [HttpGet("overdue")]
        [Authorize(Roles = "Admin,Manager")]
        [ProducesResponseType(typeof(IEnumerable<TaskDto>), StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetOverdueTasks()
        {
            var tasks = await _unitOfWork.Tasks.GetOverdueTasksAsync();
            return Ok(tasks.Select(MapToTaskDto));
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        [ProducesResponseType(typeof(TaskDto), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<TaskDto>> CreateTask([FromBody] CreateTaskRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = GetCurrentUserId();

            var task = new Models.TaskItem
            {
                Title = request.Title,
                Description = request.Description,
                Priority = request.Priority,
                Status = TaskStatus.ToDo,
                DueDate = request.DueDate,
                CreatedById = userId,
                AssignedToId = request.AssignedToId,
                ParentTaskId = request.ParentTaskId,
                Tags = request.Tags,
                EstimatedHours = request.EstimatedHours,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _unitOfWork.Tasks.Add(task);
            await _unitOfWork.CompleteAsync();

            // Reload with relationships
            var createdTask = await _unitOfWork.Tasks.GetTaskWithDetailsAsync(task.Id);

            return CreatedAtAction(
                nameof(GetTask), 
                new { id = task.Id }, 
                MapToTaskDto(createdTask!));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Manager,User")]
        [ProducesResponseType(typeof(TaskDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<TaskDto>> UpdateTask(int id, [FromBody] UpdateTaskRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var task = await _unitOfWork.Tasks.GetByIdAsync(id);

            if (task == null)
            {
                return NotFound(new { message = $"Task with ID {id} not found" });
            }

            // Check permissions
            if (!CanModifyTask(task))
            {
                return Forbid();
            }

            // Update fields
            if (request.Title != null) task.Title = request.Title;
            if (request.Description != null) task.Description = request.Description;
            if (request.Status.HasValue) 
            {
                task.Status = request.Status.Value;
                if (request.Status.Value == TaskStatus.Done && !task.CompletedAt.HasValue)
                {
                    task.CompletedAt = DateTime.UtcNow;
                }
            }
            if (request.Priority.HasValue) task.Priority = request.Priority.Value;
            if (request.DueDate.HasValue) task.DueDate = request.DueDate.Value;
            if (request.AssignedToId.HasValue) task.AssignedToId = request.AssignedToId.Value;
            if (request.Tags != null) task.Tags = request.Tags;
            if (request.EstimatedHours.HasValue) task.EstimatedHours = request.EstimatedHours.Value;
            if (request.ActualHours.HasValue) task.ActualHours = request.ActualHours.Value;

            task.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Tasks.Update(task);
            await _unitOfWork.CompleteAsync();

            var updatedTask = await _unitOfWork.Tasks.GetTaskWithDetailsAsync(id);
            return Ok(MapToTaskDto(updatedTask!));
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _unitOfWork.Tasks.GetByIdAsync(id);

            if (task == null)
            {
                return NotFound(new { message = $"Task with ID {id} not found" });
            }

            // Check for subtasks
            var subtasks = await _unitOfWork.Tasks.GetSubTasksAsync(id);
            if (subtasks.Any())
            {
                return BadRequest(new { message = "Cannot delete task with subtasks. Delete subtasks first." });
            }

            _unitOfWork.Tasks.Remove(task);
            await _unitOfWork.CompleteAsync();

            return NoContent();
        }

        [HttpGet("search")]
        [Authorize(Roles = "Admin,Manager,User")]
        [ProducesResponseType(typeof(IEnumerable<TaskDto>), StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<TaskDto>>> SearchTasks([FromQuery] string term)
        {
            if (string.IsNullOrWhiteSpace(term))
            {
                return BadRequest(new { message = "Search term is required" });
            }

            var userId = GetCurrentUserId();
            var userRole = GetCurrentUserRole();

            var tasks = await _unitOfWork.Tasks.SearchTasksAsync(
                term, 
                userRole == "Admin" ? null : userId);

            return Ok(tasks.Select(MapToTaskDto));
        }

        #region Helper Methods

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        private string GetCurrentUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }

        private bool HasAccessToTask(Models.TaskItem task)
        {
            var userId = GetCurrentUserId();
            var userRole = GetCurrentUserRole();

            if (userRole == "Admin") return true;
            return task.CreatedById == userId || task.AssignedToId == userId;
        }

        private bool CanModifyTask(Models.TaskItem task)
        {
            var userId = GetCurrentUserId();
            var userRole = GetCurrentUserRole();

            if (userRole == "Admin" || userRole == "Manager") return true;
            return task.AssignedToId == userId; // Users can only modify their assigned tasks
        }

        private IEnumerable<Models.TaskItem> ApplyFilters(IEnumerable<Models.TaskItem> tasks, TaskFilterRequest filter)
        {
            if (filter.Status.HasValue)
                tasks = tasks.Where(t => t.Status == filter.Status.Value);

            if (filter.Priority.HasValue)
                tasks = tasks.Where(t => t.Priority == filter.Priority.Value);

            if (filter.AssignedToId.HasValue)
                tasks = tasks.Where(t => t.AssignedToId == filter.AssignedToId.Value);

            if (filter.DueDateFrom.HasValue)
                tasks = tasks.Where(t => t.DueDate >= filter.DueDateFrom.Value);

            if (filter.DueDateTo.HasValue)
                tasks = tasks.Where(t => t.DueDate <= filter.DueDateTo.Value);

            if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
                tasks = tasks.Where(t => 
                    t.Title.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase) ||
                    (t.Description?.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase) ?? false));

            if (filter.IsOverdue.HasValue)
            {
                var now = DateTime.UtcNow;
                if (filter.IsOverdue.Value)
                    tasks = tasks.Where(t => t.DueDate < now && t.Status != TaskStatus.Done);
                else
                    tasks = tasks.Where(t => t.DueDate >= now || t.Status == TaskStatus.Done);
            }

            return tasks;
        }

        private TaskDto MapToTaskDto(Models.TaskItem task)
        {
            return new TaskDto
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                Status = task.Status,
                Priority = task.Priority,
                DueDate = task.DueDate,
                CompletedAt = task.CompletedAt,
                CreatedAt = task.CreatedAt,
                UpdatedAt = task.UpdatedAt,
                CreatedBy = task.CreatedBy != null ? new UserDto
                {
                    Id = task.CreatedBy.Id,
                    Email = task.CreatedBy.Email,
                    FirstName = task.CreatedBy.FirstName,
                    LastName = task.CreatedBy.LastName,
                    Role = task.CreatedBy.Role
                } : null,
                AssignedTo = task.AssignedTo != null ? new UserDto
                {
                    Id = task.AssignedTo.Id,
                    Email = task.AssignedTo.Email,
                    FirstName = task.AssignedTo.FirstName,
                    LastName = task.AssignedTo.LastName,
                    Role = task.AssignedTo.Role
                } : null,
                ParentTaskId = task.ParentTaskId,
                SubTasks = task.SubTasks?.Select(st => new TaskSummaryDto
                {
                    Id = st.Id,
                    Title = st.Title,
                    Status = st.Status,
                    Priority = st.Priority,
                    DueDate = st.DueDate
                }).ToList() ?? new List<TaskSummaryDto>(),
                Tags = task.Tags,
                EstimatedHours = task.EstimatedHours,
                ActualHours = task.ActualHours
            };
        }

        #endregion
    }
}
