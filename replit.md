# StudyPlanner - Learning Goal Management Application

## Overview

StudyPlanner is a full-stack web application designed to help users manage their learning goals and study materials. The application allows users to create learning goals with specific timelines, priorities, and progress tracking, while organizing associated study materials like books, videos, articles, and practice resources. Built with a modern React frontend and Express backend, it provides a comprehensive dashboard for personal learning management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Design**: RESTful API with structured error handling and request logging
- **Data Storage**: In-memory storage implementation with interface-based design for easy database migration
- **Validation**: Zod schemas shared between frontend and backend for consistent data validation

### Database Schema Design
The application uses Drizzle ORM with PostgreSQL schema definitions:
- **Goals Table**: Stores learning goals with title, description, dates, priority, status, and progress tracking
- **Materials Table**: Stores study materials linked to goals with type categorization and completion status
- **Relationships**: One-to-many relationship between goals and materials with cascade deletion

### Component Architecture
- **Modular Components**: Reusable UI components following shadcn/ui patterns
- **Modal System**: Dedicated modals for goal creation and detailed goal management
- **Dashboard Layout**: Sidebar navigation with main content area and stats overview
- **Form Components**: Specialized forms for goal and material management with validation

### Development Architecture
- **Monorepo Structure**: Client, server, and shared code in organized directories
- **Shared Types**: Common TypeScript types and Zod schemas in shared directory
- **Development Tools**: Hot module replacement, TypeScript checking, and development error overlays
- **Build Process**: Separate client and server builds with optimized production output

## External Dependencies

### Database & ORM
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect
- **Neon Database**: Serverless PostgreSQL database service (via @neondatabase/serverless)
- **Database Configuration**: Configured for PostgreSQL with environment-based connection strings

### UI & Styling
- **Radix UI**: Headless UI primitives for accessibility and behavior (@radix-ui/react-*)
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **shadcn/ui**: Pre-built component library with consistent styling patterns
- **Lucide React**: Icon library for consistent iconography

### State Management & API
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Hook Form**: Form state management with minimal re-renders
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

### Development & Build Tools
- **Vite**: Fast build tool with HMR and optimized bundling
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast JavaScript bundler for server-side code
- **PostCSS**: CSS processing with Tailwind CSS integration

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Conditional CSS class management
- **class-variance-authority**: Type-safe component variant system
- **nanoid**: URL-safe unique ID generation