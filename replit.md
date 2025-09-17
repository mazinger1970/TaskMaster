# Overview

TaskFlow is a modern project management application built with React and Express.js, designed for Korean users. The application provides a comprehensive dashboard for managing projects and tasks with a Kanban-style board interface. It features project creation, task management with drag-and-drop functionality, user assignment, progress tracking, and real-time statistics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using React with TypeScript and follows a component-based architecture:

- **UI Framework**: React 18 with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

The application uses a modular component structure with reusable UI components, separated business logic, and clear separation between pages, components, and utilities.

## Backend Architecture

The backend follows a RESTful API design using Express.js:

- **Framework**: Express.js with TypeScript for server-side logic
- **API Design**: RESTful endpoints for projects, tasks, and users
- **Data Layer**: Storage abstraction with in-memory implementation (designed for easy database integration)
- **Validation**: Zod schemas for request/response validation
- **Development**: Hot reload and middleware for request logging

The server implements a clean separation between routes, storage layer, and business logic, making it easy to swap storage implementations.

## Data Storage Solutions

Currently uses an in-memory storage implementation with plans for PostgreSQL integration:

- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: Well-defined database schema with proper relationships
- **Migration**: Drizzle Kit for database migrations
- **Connection**: Neon Database serverless connection ready for deployment

The storage layer is abstracted through interfaces, allowing easy transition from in-memory to database storage.

## Authentication and Authorization

The application includes user management infrastructure:

- **User Model**: Users with roles, avatars, and profile information
- **Session Management**: Express session configuration with PostgreSQL session store
- **Role-based Access**: Basic role system (Project Manager, members)

Currently implemented with sample data, but ready for full authentication implementation.

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL for production data storage
- **Drizzle ORM**: Type-safe database operations and migrations

## UI and Design System
- **shadcn/ui**: Comprehensive component library built on Radix UI
- **Radix UI**: Headless UI primitives for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

## Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds

## Replit Integration
- **Replit Plugins**: Development banner, error overlay, and cartographer for enhanced development experience
- **Runtime Error Modal**: Better error handling during development

## Form and Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation for type-safe data handling
- **Hookform Resolvers**: Integration between React Hook Form and Zod

## Utilities and Helpers
- **Class Variance Authority**: Type-safe CSS class variants
- **clsx & tailwind-merge**: Utility for conditional CSS classes
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation