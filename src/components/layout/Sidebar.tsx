import React from 'react';
import { ChevronRight, CheckCircle, Circle, Clock } from 'lucide-react';
import { useTutorialStore, useProgressStore } from '../../store';
import { Button } from '../ui/Button';
import { cn, formatTime } from '../../lib/utils';
import type { Tutorial, Lesson } from '../../types';

interface SidebarProps {
  className?: string;
  onLessonSelect?: (tutorial: Tutorial, lesson: Lesson) => void;
}

export function Sidebar({ className, onLessonSelect }: SidebarProps) {
  const { tutorials, currentTutorial, currentLesson } = useTutorialStore();
  const { completedLessons, startedTutorials } = useProgressStore();

  const isLessonCompleted = (lessonId: string) => completedLessons.includes(lessonId);
  const isTutorialStarted = (tutorialId: string) => startedTutorials.includes(tutorialId);

  const handleLessonClick = (tutorial: Tutorial, lesson: Lesson) => {
    onLessonSelect?.(tutorial, lesson);
  };

  return (
    <div className={cn('pb-12', className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Tutorials
          </h2>
          <div className="space-y-1">
            {tutorials.map((tutorial) => (
              <TutorialSection
                key={tutorial.id}
                tutorial={tutorial}
                isStarted={isTutorialStarted(tutorial.id)}
                isCurrentTutorial={currentTutorial?.id === tutorial.id}
                currentLessonId={currentLesson?.id}
                completedLessons={completedLessons}
                onLessonClick={handleLessonClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface TutorialSectionProps {
  tutorial: Tutorial;
  isStarted: boolean;
  isCurrentTutorial: boolean;
  currentLessonId?: string;
  completedLessons: string[];
  onLessonClick: (tutorial: Tutorial, lesson: Lesson) => void;
}

function TutorialSection({
  tutorial,
  isStarted,
  isCurrentTutorial,
  currentLessonId,
  completedLessons,
  onLessonClick,
}: TutorialSectionProps) {
  const [isExpanded, setIsExpanded] = React.useState(isCurrentTutorial);
  
  const completedCount = tutorial.lessons.filter(lesson => 
    completedLessons.includes(lesson.id)
  ).length;
  
  const progressPercentage = (completedCount / tutorial.lessons.length) * 100;

  React.useEffect(() => {
    if (isCurrentTutorial) {
      setIsExpanded(true);
    }
  }, [isCurrentTutorial]);

  return (
    <div className="space-y-1">
      <Button
        variant="ghost"
        className="w-full justify-start px-4 py-2 h-auto"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <ChevronRight 
          className={cn(
            "mr-2 h-4 w-4 transition-transform",
            isExpanded && "rotate-90"
          )} 
        />
        <div className="flex-1 text-left">
          <div className="flex items-center justify-between">
            <span className="font-medium">{tutorial.title}</span>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{formatTime(tutorial.estimatedTime)}</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {tutorial.description}
          </div>
          {isStarted && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>{completedCount} of {tutorial.lessons.length} completed</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div 
                  className="bg-primary h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </Button>
      
      {isExpanded && (
        <div className="ml-6 space-y-1">
          {tutorial.lessons.map((lesson, index) => {
            const isCompleted = completedLessons.includes(lesson.id);
            const isCurrent = currentLessonId === lesson.id;
            
            return (
              <Button
                key={lesson.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start px-4 py-2 h-auto text-sm",
                  isCurrent && "bg-accent text-accent-foreground"
                )}
                onClick={() => onLessonClick(tutorial, lesson)}
              >
                <div className="mr-3 flex-shrink-0">
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium">
                    {index + 1}. {lesson.title}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {lesson.description}
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
