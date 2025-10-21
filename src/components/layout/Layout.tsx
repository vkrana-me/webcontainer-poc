import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { cn } from '../../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  onLessonSelect?: (tutorial: any, lesson: any) => void;
}

export function Layout({ children, showSidebar = true, onLessonSelect }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        {/* Sidebar */}
        {showSidebar && (
          <>
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
              <div 
                className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            {/* Sidebar */}
            <aside className={cn(
              "fixed top-14 z-50 h-[calc(100vh-3.5rem)] w-72 shrink-0 border-r bg-background transition-transform md:sticky md:block",
              sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
            )}>
              <div className="h-full overflow-auto">
                <Sidebar onLessonSelect={onLessonSelect} />
              </div>
            </aside>
          </>
        )}
        
        {/* Main content */}
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
