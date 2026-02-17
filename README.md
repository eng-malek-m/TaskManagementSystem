# Task Management System

A **production-ready**, full-stack task management application built with **.NET 8** and **React TypeScript**. Demonstrates enterprise-grade architecture patterns, security best practices, and scalable code design.

![.NET 8](https://img.shields.io/badge/.NET-8.0-blue)
![React](https://img.shields.io/badge/React-18.2-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6)
![Entity Framework](https://img.shields.io/badge/EF%20Core-8.0-purple)
![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-red)

## 🎯 Project Overview



- ✅ **High-quality applications** with clean architecture
- ✅ **Testable and scalable code** using Repository & Unit of Work patterns
- ✅ **SQL database skills** with Entity Framework Core and complex queries
- ✅ **Microsoft ecosystem** expertise (.NET 8, SQL Server, Azure-ready)
- ✅ **Full-stack development** with modern React frontend
- ✅ **Security best practices** (JWT, BCrypt, RBAC)

## 🏗️ Architecture

### Backend (ASP.NET Core 8)

```
src/TaskManager.API/
├── Controllers/          # RESTful API controllers with proper HTTP status codes
├── Models/               # Entity models with data annotations
│   └── DTOs/            # Data Transfer Objects for API contracts
├── Data/                 # Data access layer
│   ├── ApplicationDbContext.cs
│   ├── IRepository.cs    # Generic repository interface
│   ├── Repository.cs     # Generic repository implementation
│   ├── IUnitOfWork.cs    # Unit of Work pattern
│   ├── UnitOfWork.cs
│   ├── ITaskRepository.cs
│   └── TaskRepository.cs # Specialized repository with complex queries
├── Services/             # Business logic layer
│   ├── IAuthService.cs
│   └── AuthService.cs    # JWT authentication & BCrypt password hashing
└── Tests/                # Unit & integration tests
```

### Frontend (React 18 + TypeScript)

```
src/TaskManager.Web/
├── components/           # Reusable UI components
├── contexts/            # React contexts (Auth)
├── pages/               # Route pages
├── services/            # API client & React Query hooks
├── types/               # TypeScript interfaces
└── App.tsx              # Main application with routing
```

## 🚀 Key Features

### Backend Features

| Feature | Implementation |
|---------|---------------|
| **Authentication** | JWT tokens with refresh token support |
| **Password Security** | BCrypt hashing (work factor 12) |
| **Authorization** | Role-based access control (Admin, Manager, User) |
| **Database** | SQL Server with Entity Framework Core |
| **Architecture** | Repository Pattern + Unit of Work |
| **API Design** | RESTful with proper HTTP status codes |
| **Documentation** | Swagger/OpenAPI with JWT support |
| **Validation** | Model validation with Data Annotations |
| **Error Handling** | Global exception handling |
| **Health Checks** | Database connectivity monitoring |

### Frontend Features

| Feature | Technology |
|---------|-----------|
| **Framework** | React 18 with TypeScript |
| **Build Tool** | Vite (fast HMR) |
| **Styling** | Tailwind CSS |
| **State Management** | Zustand (auth) + React Query (server state) |
| **Forms** | React Hook Form + Zod validation |
| **Charts** | Recharts for data visualization |
| **Routing** | React Router v6 |
| **Icons** | Lucide React |

## 🛠️ Tech Stack

### Backend
- **.NET 8** - Latest LTS version
- **Entity Framework Core 8** - ORM with SQL Server
- **ASP.NET Core Identity** - Authentication framework
- **JWT Bearer** - Token-based authentication
- **BCrypt.Net** - Password hashing
- **Swashbuckle** - API documentation
- **xUnit + Moq** - Testing framework

### Frontend
- **React 18** - UI library
- **TypeScript 5.3** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Recharts** - Data visualization

### Database
- **SQL Server** - Relational database
- **Entity Framework Migrations** - Schema versioning

## 📊 Database Schema

```sql
-- Users Table
CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY,
    Email NVARCHAR(100) UNIQUE NOT NULL,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    PasswordHash NVARCHAR(MAX) NOT NULL,
    Role NVARCHAR(50) DEFAULT 'User',
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    IsActive BIT DEFAULT 1
);

-- Tasks Table
CREATE TABLE Tasks (
    Id INT PRIMARY KEY IDENTITY,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(2000),
    Status INT DEFAULT 0, -- 0: ToDo, 1: InProgress, 2: InReview, 3: Done, 4: Cancelled
    Priority INT DEFAULT 1, -- 0: Low, 1: Medium, 2: High, 3: Critical
    DueDate DATETIME2,
    CompletedAt DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 DEFAULT GETUTCDATE(),
    CreatedById INT FOREIGN KEY REFERENCES Users(Id),
    AssignedToId INT FOREIGN KEY REFERENCES Users(Id),
    ParentTaskId INT FOREIGN KEY REFERENCES Tasks(Id),
    Tags NVARCHAR(500),
    EstimatedHours DECIMAL(10,2),
    ActualHours DECIMAL(10,2)
);
```

## 🔐 Security Implementation

### Authentication Flow
1. User submits credentials (email/password)
2. Password verified using BCrypt
3. JWT token generated with claims (user ID, email, role)
4. Token returned to client and stored in localStorage
5. Subsequent requests include token in Authorization header
6. Server validates token and extracts user context

### Authorization Rules
- **Admin**: Full access to all endpoints and data
- **Manager**: Can create tasks, view all tasks, manage team
- **User**: Can only view and update assigned tasks

### Password Security
- BCrypt hashing with work factor 12
- Salting automatically handled by BCrypt
- Never store plain-text passwords

## 🚀 Getting Started

### Prerequisites
- .NET 8 SDK
- SQL Server (LocalDB or full instance)
- Node.js 18+

### Backend Setup

```bash
# Navigate to API project
cd src/TaskManager.API

# Restore packages
dotnet restore

# Update database connection string in appsettings.json
# Default: Server=(localdb)\mssqllocaldb;Database=TaskManagerDb;...

# Run migrations
dotnet ef database update

# Run the API
dotnet run
```

API will be available at `https://localhost:5000`
Swagger UI at `https://localhost:5000/swagger`

### Frontend Setup

```bash
# Navigate to Web project
cd src/TaskManager.Web

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

### Default Login Credentials
- **Email**: admin@taskmanager.com
- **Password**: Admin123!

## 🧪 Testing

### Run Backend Tests
```bash
cd src/TaskManager.API
dotnet test
```

### Run Frontend Tests
```bash
cd src/TaskManager.Web
npm test
```

## 📈 Performance Optimizations

### Backend
- **Entity Framework**: Compiled queries, eager loading, indexing
- **Database**: Indexed columns (Status, Priority, DueDate, Email)
- **API**: Async/await throughout, DTOs to prevent over-fetching
- **Caching**: Response caching for statistics endpoints

### Frontend
- **React Query**: Stale-while-revalidate caching strategy
- **Code Splitting**: Route-based lazy loading
- **Optimistic Updates**: Immediate UI feedback
- **Debouncing**: Search input with 300ms debounce

## 🐳 Docker Support (Optional)

```dockerfile
# Dockerfile for API
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
# ... build steps

# Dockerfile for Web
FROM node:18-alpine
# ... build steps
```

## 📚 API Documentation

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/auth/login | Authenticate user |
| POST | /api/v1/auth/register | Register new user |
| POST | /api/v1/auth/refresh | Refresh JWT token |

### Task Endpoints
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/v1/tasks | Get all tasks (with filters) | Any |
| GET | /api/v1/tasks/{id} | Get task by ID | Any |
| POST | /api/v1/tasks | Create new task | Admin, Manager |
| PUT | /api/v1/tasks/{id} | Update task | Any (permissions apply) |
| DELETE | /api/v1/tasks/{id} | Delete task | Admin, Manager |
| GET | /api/v1/tasks/statistics | Get task statistics | Admin, Manager |
| GET | /api/v1/tasks/overdue | Get overdue tasks | Admin, Manager |
| GET | /api/v1/tasks/search | Search tasks | Any |

## 🎯 Design Patterns Used

1. **Repository Pattern** - Abstracts data access
2. **Unit of Work** - Manages transactions
3. **Dependency Injection** - Loose coupling
4. **DTO Pattern** - API contract separation
5. **CQRS** - Separate read/write models (prepared for)
6. **Factory Pattern** - Service creation
7. **Observer Pattern** - React Query cache updates

## 🔧 Development Best Practices

- **SOLID Principles** - Single responsibility, dependency inversion
- **DRY** - Don't Repeat Yourself
- **KISS** - Keep It Simple, Stupid
- **YAGNI** - You Aren't Gonna Need It
- **Clean Code** - Meaningful names, small functions
- **Git Flow** - Feature branches, pull requests

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Built with ❤️ for Formation Search interview process.

---

**Note**: This project demonstrates enterprise-level coding standards and is designed to showcase:
- Scalable architecture
- Security consciousness
- Modern development practices
- Full-stack capabilities
- Microsoft ecosystem proficiency
