import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Layout } from './components/layout/Layout';
import { TutorialContent } from './components/tutorial/TutorialContent';
import { Playground } from './components/playground/Playground';
import { useTutorialStore, useProgressStore } from './store';
import { reactBasicsTutorial } from './content/tutorials/react-basics';
import type { Tutorial, Lesson } from './types';

function App() {
  const {
    tutorials,
    currentTutorial,
    currentLesson,
    setTutorials,
    setCurrentTutorial,
    setCurrentLesson,
  } = useTutorialStore();

  const { startTutorial, setCurrentLesson: setProgressCurrentLesson } = useProgressStore();

  const [showPlayground, setShowPlayground] = useState(false);

  // Initialize tutorials
  useEffect(() => {
    setTutorials([reactBasicsTutorial]);
    
    // Set default tutorial and lesson
    if (!currentTutorial && !currentLesson) {
      setCurrentTutorial(reactBasicsTutorial);
      setCurrentLesson(reactBasicsTutorial.lessons[0]);
      setProgressCurrentLesson(reactBasicsTutorial.lessons[0].id);
      startTutorial(reactBasicsTutorial.id);
    }
  }, []);

  const handleLessonSelect = (tutorial: Tutorial, lesson: Lesson) => {
    setCurrentTutorial(tutorial);
    setCurrentLesson(lesson);
    setProgressCurrentLesson(lesson.id);
    startTutorial(tutorial.id);
    
    // Show playground if lesson has a template
    setShowPlayground(!!lesson.template);
  };

  const handleNext = () => {
    if (!currentTutorial || !currentLesson) return;
    
    const currentIndex = currentTutorial.lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex < currentTutorial.lessons.length - 1) {
      const nextLesson = currentTutorial.lessons[currentIndex + 1];
      handleLessonSelect(currentTutorial, nextLesson);
    }
  };

  const handlePrevious = () => {
    if (!currentTutorial || !currentLesson) return;
    
    const currentIndex = currentTutorial.lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex > 0) {
      const prevLesson = currentTutorial.lessons[currentIndex - 1];
      handleLessonSelect(currentTutorial, prevLesson);
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <Layout onLessonSelect={handleLessonSelect}>
            {currentLesson ? (
              <div className="h-[calc(100vh-3.5rem)]">
                {showPlayground && currentLesson.template ? (
                  <PanelGroup direction="horizontal" className="h-full">
                    <Panel defaultSize={40} minSize={30} maxSize={60}>
                      <TutorialContent
                        lesson={currentLesson}
                        onNext={handleNext}
                        onPrevious={handlePrevious}
                      />
                    </Panel>
                    <PanelResizeHandle className="w-1 bg-border hover:bg-border/80 transition-colors" />
                    <Panel defaultSize={60} minSize={40}>
                      <Playground template={currentLesson.template} />
                    </Panel>
                  </PanelGroup>
                ) : (
                  <TutorialContent
                    lesson={currentLesson}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                  />
                )}
              </div>
            ) : (
              <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Welcome to React Learn
                  </h1>
                  <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
                    Master React through interactive tutorials and hands-on coding exercises.
                    Build real applications while learning the fundamentals.
                  </p>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
                      <div className="p-6 rounded-lg border bg-card">
                        <h3 className="font-semibold mb-2">Interactive Learning</h3>
                        <p className="text-sm text-muted-foreground">
                          Learn by doing with our interactive playground powered by WebContainers
                        </p>
                      </div>
                      <div className="p-6 rounded-lg border bg-card">
                        <h3 className="font-semibold mb-2">Real Projects</h3>
                        <p className="text-sm text-muted-foreground">
                          Build actual React applications from simple components to full-stack apps
                        </p>
                      </div>
                      <div className="p-6 rounded-lg border bg-card">
                        <h3 className="font-semibold mb-2">Track Progress</h3>
                        <p className="text-sm text-muted-foreground">
                          Monitor your learning journey with detailed progress tracking
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Layout>
        } />
        <Route path="/playground" element={
          <Layout showSidebar={false}>
            <Playground />
          </Layout>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
