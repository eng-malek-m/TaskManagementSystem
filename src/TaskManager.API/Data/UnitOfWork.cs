namespace TaskManager.API.Data
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private IRepository<Models.User>? _users;
        private ITaskRepository? _tasks;

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
        }

        public IRepository<Models.User> Users => _users ??= new Repository<Models.User>(_context);
        public ITaskRepository Tasks => _tasks ??= new TaskRepository(_context);

        public async Task<int> CompleteAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
            GC.SuppressFinalize(this);
        }
    }
}
