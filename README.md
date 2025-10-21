# React Learn Platform

An interactive learning platform for React, inspired by [learn.nuxt.com](https://learn.nuxt.com), powered by WebContainers for in-browser code execution.

## Features

- **Interactive Tutorials**: Step-by-step React lessons with live coding
- **WebContainer Integration**: Run full-stack applications directly in the browser
- **Code Editor**: Monaco Editor with syntax highlighting and IntelliSense
- **Live Preview**: Real-time preview of your React applications
- **Progress Tracking**: Track your learning journey and completed lessons
- **Responsive Design**: Works on desktop and mobile devices

## Architecture

This project demonstrates a similar architecture to learn.nuxt.com but built for React:

- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **State Management**: Zustand for global state
- **WebContainer**: Browser-based Node.js runtime for code execution
- **UI Components**: Radix UI primitives with custom styling
- **Code Editor**: Monaco Editor for VS Code-like experience

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:5173](http://localhost:5173) in your browser

## Project Structure

```
src/
├── components/
│   ├── layout/          # Header, Sidebar, Layout components
│   ├── tutorial/        # Tutorial content and navigation
│   ├── playground/      # Code editor, file explorer, preview
│   └── ui/             # Reusable UI components
├── content/
│   ├── tutorials/       # Tutorial content and lessons
│   └── templates/       # WebContainer project templates
├── hooks/              # Custom React hooks
├── services/           # WebContainer and other services
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
└── lib/                # Utility functions
```

## Key Technologies

- **React 18+**: Frontend framework with concurrent features
- **TypeScript**: Type safety and better DX
- **Vite**: Fast build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **WebContainer API**: Browser-based Node.js runtime
- **Monaco Editor**: VS Code editor in the browser
- **Zustand**: Lightweight state management
- **Radix UI**: Accessible component primitives

## WebContainer Integration

The platform uses WebContainers to run Node.js applications directly in the browser:

1. **Boot Container**: Initialize a WebContainer instance
2. **Mount Files**: Load tutorial template files
3. **Install Dependencies**: Run npm install in the container
4. **Start Dev Server**: Launch the React development server
5. **Live Preview**: Display the running application

## Adding New Tutorials

1. Create a new tutorial file in `src/content/tutorials/`
2. Define lessons with content, objectives, and templates
3. Create corresponding templates in `src/content/templates/`
4. Add the tutorial to the tutorials array in `App.tsx`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Inspiration

This project is heavily inspired by:
- [learn.nuxt.com](https://learn.nuxt.com) - Nuxt.js interactive tutorial
- [learn.svelte.dev](https://learn.svelte.dev) - Svelte interactive tutorial
- [WebContainers](https://webcontainers.io/) - Browser-based development environments
