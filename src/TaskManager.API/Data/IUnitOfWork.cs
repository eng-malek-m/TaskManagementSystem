namespace TaskManager.API.Data
{
    public interface IUnitOfWork : IDisposable
    {
        IRepository<Models.User> Users { get; }
        ITaskRepository Tasks { get; }
        Task<int> CompleteAsync();
    }
}
