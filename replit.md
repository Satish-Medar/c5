# MAITRI Interactive Avatar Application

## Overview

MAITRI is a React-based interactive avatar application that features a 3D animated robot character with emotion detection simulation and real-time interaction capabilities. The application uses Three.js for 3D rendering with WebGL fallback support, Express.js backend, and PostgreSQL database with Drizzle ORM. The avatar can display different emotions (happy, sad, neutral) and respond to keyboard controls for rotation and emotion changes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **3D Graphics**: Three.js ecosystem (@react-three/fiber, @react-three/drei, @react-three/postprocessing)
- **UI Components**: Radix UI primitives with Tailwind CSS for styling
- **State Management**: Zustand with subscribeWithSelector middleware for avatar state, game state, and audio management
- **Fallback Strategy**: WebGL detection with 2D fallback avatar for unsupported devices
- **Styling**: Tailwind CSS with custom design system using CSS variables

### Backend Architecture
- **Server**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Storage**: Configurable storage interface with in-memory implementation for development
- **Development**: Hot module replacement with Vite integration
- **Build**: ESBuild for server bundling

### Database Schema
- **Users Table**: Basic user management with id, username, and password fields
- **Schema Validation**: Zod integration for runtime type checking
- **Migrations**: Drizzle Kit for database schema management

### State Management Design
- **Avatar State (useMaitri)**: Manages emotion states (neutral/happy/sad) and rotation (0-360 degrees)
- **Game State (useGame)**: Controls application phases (ready/playing/ended)
- **Audio State (useAudio)**: Handles background music, sound effects, and mute functionality
- **Reactive Updates**: Zustand subscriptions enable real-time avatar responses

### Input System
- **Keyboard Controls**: Arrow keys and WASD for rotation, H/S/N for emotions, R for reset
- **Button Controls**: On-screen UI buttons for touch/mouse interaction
- **Key Mapping**: Configurable control scheme using @react-three/drei KeyboardControls

### Asset Management
- **Avatar Textures**: PNG files for different emotional states with transparent backgrounds
- **3D Models**: Support for GLTF/GLB format models
- **Audio Assets**: MP3/OGG/WAV support for sound effects and background music
- **Font Assets**: Inter font family integration

### WebGL Compatibility
- **Detection**: Robust WebGL support checking with context attribute testing
- **Error Handling**: WebGL error boundary with graceful fallback
- **Fallback Avatar**: CSS-based 2D robot avatar matching 3D avatar functionality
- **Progressive Enhancement**: 3D features when available, 2D fallback otherwise

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting via @neondatabase/serverless
- **Connection**: Environment variable-based connection string (DATABASE_URL)

### Development Tools
- **Drizzle Kit**: Database migration and schema management
- **TypeScript**: Static type checking across client/server/shared code
- **Vite**: Frontend development server with HMR
- **ESBuild**: Production server bundling

### UI Framework Dependencies
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for UI elements
- **Class Variance Authority**: Type-safe component variant management

### 3D Graphics Stack
- **Three.js**: Core 3D rendering engine
- **React Three Fiber**: React renderer for Three.js
- **React Three Drei**: Helper components and utilities
- **React Three Postprocessing**: Visual effects and post-processing

### Audio System
- **HTML5 Audio API**: Native browser audio playback
- **Sound Management**: Zustand-based audio state with mute controls
- **Format Support**: MP3, OGG, WAV audio file compatibility