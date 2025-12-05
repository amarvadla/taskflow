# Todo List Application

## Overview

A clean, productivity-focused todo list application inspired by Linear and Todoist design principles. The application allows users to create, manage, and track tasks with deadlines, descriptions, and completion status. Built with a modern full-stack architecture using React, Express, and PostgreSQL with Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- Single-page application using Wouter for client-side routing
- Component-based architecture with reusable UI components from shadcn/ui (Radix UI primitives)
- State management via TanStack Query (React Query) for server state synchronization
- Form handling with React Hook Form and Zod validation

**Styling Approach**:
- Tailwind CSS for utility-first styling
- Custom design system following Linear/Todoist aesthetics (defined in `design_guidelines.md`)
- Inter font family for typography
- Consistent spacing scale (2, 4, 6, 8 units)
- "New York" style variant of shadcn/ui components
- Single-column, centered layout (max-w-3xl) for focused task management

**Key UI Patterns**:
- Modal dialogs for task creation/editing
- Card-based task display with hover interactions
- Native HTML5 date/time inputs for deadline selection
- Responsive design with mobile-first considerations
- Toast notifications for user feedback

### Backend Architecture

**Framework**: Express.js with TypeScript
- RESTful API design pattern
- Modular route handling in `server/routes.ts`
- Separation of concerns with storage abstraction layer
- HTTP server with middleware for JSON parsing and logging

**API Endpoints**:
- `GET /api/tasks` - Retrieve all tasks
- `GET /api/tasks/:id` - Retrieve single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update existing task
- `DELETE /api/tasks/:id` - Delete task

**Storage Layer**:
- Interface-based storage abstraction (`IStorage`) for flexibility
- In-memory storage implementation (`MemStorage`) for development
- Designed to support PostgreSQL via Drizzle ORM in production
- UUID-based primary keys for all entities

**Request/Response Flow**:
- Input validation using Zod schemas before database operations
- Structured error handling with appropriate HTTP status codes
- JSON-based request/response format

### Data Schema

**Tasks Table**:
- `id`: UUID primary key (auto-generated)
- `title`: Required text field (1-200 characters)
- `description`: Optional text field (max 1000 characters)
- `deadline`: Optional timestamp for task due date/time
- `completed`: Boolean flag (defaults to false)

**Users Table** (for future authentication):
- `id`: UUID primary key
- `username`: Unique text field
- `password`: Hashed password field

**Validation Rules**:
- Title: Required, 1-200 characters
- Description: Optional, max 1000 characters
- Deadline: Optional ISO datetime string
- Completed: Optional boolean

### Build System

**Development**:
- Vite for fast frontend development with HMR
- tsx for TypeScript execution on backend
- Separate dev servers for client and server in development mode

**Production Build**:
- esbuild for server bundling with selective dependency bundling
- Vite build for optimized client bundle
- Static file serving from Express in production
- Build output to `dist/` directory

**Module System**: ES modules throughout (type: "module" in package.json)

### Code Organization

```
client/
  src/
    components/ui/     # Reusable shadcn/ui components
    pages/            # Route-level page components
    hooks/            # Custom React hooks
    lib/              # Utility functions and query client setup
server/
  routes.ts          # API route definitions
  storage.ts         # Data access layer
  index.ts           # Express server setup
  static.ts          # Static file serving
  vite.ts            # Vite dev server integration
shared/
  schema.ts          # Shared data models and Zod schemas
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database (configured via Drizzle but not yet connected)
- **Drizzle ORM**: Type-safe database toolkit and query builder
- Connection via `DATABASE_URL` environment variable
- Migration support via drizzle-kit

### UI Component Libraries
- **Radix UI**: Headless accessible component primitives (@radix-ui/react-*)
- **shadcn/ui**: Pre-styled components built on Radix UI
- **Lucide React**: Icon library for UI elements
- **Tailwind CSS**: Utility-first CSS framework

### State Management & Data Fetching
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state and validation
- **Zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

### Development Tools
- **Vite**: Frontend build tool and dev server
- **esbuild**: Fast JavaScript bundler for production builds
- **TypeScript**: Static type checking
- **PostCSS**: CSS processing with Tailwind

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional CSS class management
- **class-variance-authority**: Component variant styling patterns
- **nanoid**: Unique ID generation

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Code navigation in Replit
- **@replit/vite-plugin-dev-banner**: Development environment banner