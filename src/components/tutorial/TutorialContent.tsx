import React from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, Target, Lightbulb } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { useTutorialStore, useProgressStore } from '../../store';
import { cn } from '../../lib/utils';
import type { Lesson } from '../../types';

interface TutorialContentProps {
  lesson: Lesson;
  className?: string;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function TutorialContent({ lesson, className, onNext, onPrevious }: TutorialContentProps) {
  const { currentTutorial } = useTutorialStore();
  const { completedLessons, completeLesson } = useProgressStore();
  
  const isCompleted = completedLessons.includes(lesson.id);
  
  const handleMarkComplete = () => {
    if (!isCompleted) {
      completeLesson(lesson.id);
    }
  };

  // Simple markdown-like content renderer
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let currentElement: string[] = [];
    let inCodeBlock = false;
    let codeBlockLanguage = '';

    const flushCurrentElement = () => {
      if (currentElement.length > 0) {
        const text = currentElement.join('\n');
        if (text.trim()) {
          elements.push(
            <p key={elements.length} className="mb-4 leading-relaxed">
              {text.trim()}
            </p>
          );
        }
        currentElement = [];
      }
    };

    lines.forEach((line, index) => {
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          // End code block
          elements.push(
            <pre key={elements.length} className="mb-4 rounded-lg bg-muted p-4 overflow-x-auto">
              <code className={`language-${codeBlockLanguage}`}>
                {currentElement.join('\n')}
              </code>
            </pre>
          );
          currentElement = [];
          inCodeBlock = false;
          codeBlockLanguage = '';
        } else {
          // Start code block
          flushCurrentElement();
          inCodeBlock = true;
          codeBlockLanguage = line.slice(3);
        }
        return;
      }

      if (inCodeBlock) {
        currentElement.push(line);
        return;
      }

      if (line.startsWith('# ')) {
        flushCurrentElement();
        elements.push(
          <h1 key={elements.length} className="mb-6 text-3xl font-bold tracking-tight">
            {line.slice(2)}
          </h1>
        );
      } else if (line.startsWith('## ')) {
        flushCurrentElement();
        elements.push(
          <h2 key={elements.length} className="mb-4 text-2xl font-semibold tracking-tight">
            {line.slice(3)}
          </h2>
        );
      } else if (line.startsWith('### ')) {
        flushCurrentElement();
        elements.push(
          <h3 key={elements.length} className="mb-3 text-xl font-semibold">
            {line.slice(4)}
          </h3>
        );
      } else if (line.match(/^\d+\./)) {
        flushCurrentElement();
        const match = line.match(/^(\d+)\.\s*(.+)/);
        if (match) {
          elements.push(
            <div key={elements.length} className="mb-2 flex items-start">
              <span className="mr-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                {match[1]}
              </span>
              <span>{match[2]}</span>
            </div>
          );
        }
      } else if (line.startsWith('- ')) {
        flushCurrentElement();
        elements.push(
          <div key={elements.length} className="mb-2 flex items-start">
            <span className="mr-3 mt-2 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            <span>{line.slice(2)}</span>
          </div>
        );
      } else if (line.trim() === '') {
        flushCurrentElement();
      } else {
        currentElement.push(line);
      }
    });

    flushCurrentElement();
    return elements;
  };

  return (
    <div className={cn('h-full overflow-auto', className)}>
      <div className="container max-w-4xl py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
              <p className="mt-2 text-lg text-muted-foreground">{lesson.description}</p>
            </div>
            <div className="flex items-center space-x-2">
              {isCompleted && (
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">Completed</span>
                </div>
              )}
            </div>
          </div>
          
          {currentTutorial && (
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">{currentTutorial.title}</span>
              <span className="mx-2">•</span>
              <span>{currentTutorial.difficulty}</span>
              <span className="mx-2">•</span>
              <span>{currentTutorial.estimatedTime} minutes</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="prose prose-gray dark:prose-invert max-w-none">
          {renderContent(lesson.content)}
        </div>

        {/* Objectives */}
        {lesson.objectives && lesson.objectives.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Learning Objectives</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {lesson.objectives.map((objective, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Hints */}
        {lesson.hints && lesson.hints.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5" />
                <span>Hints</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {lesson.hints.map((hint, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-yellow-500" />
                    <span className="text-sm text-muted-foreground">{hint}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="mt-12 flex items-center justify-between border-t pt-6">
          <div>
            {lesson.prevLesson && (
              <Button variant="outline" onClick={onPrevious}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            {!isCompleted && (
              <Button onClick={handleMarkComplete}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark as Complete
              </Button>
            )}
            
            {lesson.nextLesson && (
              <Button onClick={onNext}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
