import type { Tutorial } from '../../types';
import { basicReactTemplate } from '../templates/basic-react';

export const reactBasicsTutorial: Tutorial = {
  id: 'react-basics',
  title: 'React Basics',
  description: 'Learn the fundamentals of React including components, state, and props',
  difficulty: 'beginner',
  estimatedTime: 60,
  tags: ['react', 'javascript', 'frontend', 'components'],
  lessons: [
    {
      id: 'intro-to-react',
      title: 'Introduction to React',
      description: 'Learn what React is and why it\'s useful for building user interfaces',
      content: `# Introduction to React

React is a popular JavaScript library for building user interfaces, particularly web applications. It was created by Facebook and is now maintained by Meta and the open-source community.

## What makes React special?

1. **Component-Based Architecture**: React applications are built using components - reusable pieces of UI that encapsulate their own state and logic.

2. **Virtual DOM**: React uses a virtual representation of the DOM to efficiently update the UI when data changes.

3. **Declarative**: You describe what the UI should look like for any given state, and React handles the updates.

## Your First React Component

Let's look at the \`App.tsx\` file in your project. This is a React component written in TypeScript:

\`\`\`tsx
import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <h1>React Tutorial</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
    </div>
  )
}

export default App
\`\`\`

## Key Concepts

- **JSX**: The syntax that looks like HTML but is actually JavaScript
- **State**: Data that can change over time (like the \`count\` variable)
- **Props**: Data passed from parent to child components
- **Events**: Handling user interactions like clicks

## Try It Out

1. Click the "Start Playground" button to run the React app
2. Try clicking the counter button to see state in action
3. Edit the text in \`App.tsx\` and watch it update automatically`,
      template: basicReactTemplate,
      objectives: [
        'Understand what React is and its core concepts',
        'Identify JSX syntax in React components',
        'Recognize state and event handling in the example',
        'Experience hot module replacement (HMR)'
      ],
      hints: [
        'Look for the useState hook - this manages the counter state',
        'Notice how JSX mixes HTML-like syntax with JavaScript expressions',
        'The onClick handler updates the state when the button is clicked'
      ],
      nextLesson: 'components-and-props'
    },
    {
      id: 'components-and-props',
      title: 'Components and Props',
      description: 'Learn how to create reusable components and pass data with props',
      content: `# Components and Props

Components are the building blocks of React applications. They let you split the UI into independent, reusable pieces.

## Creating Your First Component

Let's create a simple \`Welcome\` component. In your \`src/App.tsx\` file, add this above the App component:

\`\`\`tsx
interface WelcomeProps {
  name: string;
  age?: number;
}

function Welcome({ name, age }: WelcomeProps) {
  return (
    <div>
      <h2>Hello, {name}!</h2>
      {age && <p>You are {age} years old.</p>}
    </div>
  );
}
\`\`\`

## Using Props

Props (short for properties) are how you pass data to components. Update your App component to use the Welcome component:

\`\`\`tsx
function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <h1>React Tutorial</h1>
      <Welcome name="React Learner" age={25} />
      <Welcome name="Anonymous" />
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
      </div>
    </div>
  )
}
\`\`\`

## Key Points

1. **Props are read-only**: Components should never modify their props
2. **TypeScript interfaces**: Define the shape of props for better development experience
3. **Optional props**: Use \`?\` to make props optional
4. **Conditional rendering**: Use \`&&\` to conditionally show elements

## Challenge

Try creating a \`Counter\` component that accepts an initial value as a prop and manages its own count state.`,
      template: basicReactTemplate,
      objectives: [
        'Create a new React component',
        'Define and use props with TypeScript',
        'Understand the difference between props and state',
        'Practice conditional rendering'
      ],
      hints: [
        'Remember to define the props interface first',
        'Props are passed like HTML attributes',
        'Use destructuring to extract props in the function parameters'
      ],
      prevLesson: 'intro-to-react',
      nextLesson: 'state-and-events'
    },
    {
      id: 'state-and-events',
      title: 'State and Event Handling',
      description: 'Master React state management and handling user interactions',
      content: `# State and Event Handling

State allows React components to remember information and respond to user interactions. We use the \`useState\` hook to add state to functional components.

## Understanding useState

The \`useState\` hook returns an array with two elements:
1. The current state value
2. A function to update the state

\`\`\`tsx
const [count, setCount] = useState(0);
//     ^        ^           ^
//   current  setter    initial value
\`\`\`

## Event Handling

React uses SyntheticEvents, which wrap native DOM events. Common event handlers include:

- \`onClick\` - for button clicks
- \`onChange\` - for input changes
- \`onSubmit\` - for form submissions

## Practice Exercise

Let's create a more complex component. Add this to your \`App.tsx\`:

\`\`\`tsx
function TodoApp() {
  const [todos, setTodos] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  const addTodo = () => {
    if (inputValue.trim()) {
      setTodos([...todos, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeTodo = (index: number) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  return (
    <div>
      <h3>Todo List</h3>
      <div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a todo..."
        />
        <button onClick={addTodo}>Add</button>
      </div>
      <ul>
        {todos.map((todo, index) => (
          <li key={index}>
            {todo}
            <button onClick={() => removeTodo(index)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
\`\`\`

Then use it in your App component:

\`\`\`tsx
function App() {
  return (
    <div className="App">
      <h1>React Tutorial</h1>
      <TodoApp />
    </div>
  )
}
\`\`\`

## Key Concepts

1. **State updates are asynchronous**: React batches updates for performance
2. **Immutability**: Always create new objects/arrays when updating state
3. **Event handlers**: Functions that respond to user interactions
4. **Controlled components**: Form elements controlled by React state`,
      template: basicReactTemplate,
      objectives: [
        'Use useState to manage component state',
        'Handle form inputs with controlled components',
        'Implement add and remove functionality',
        'Understand state immutability principles'
      ],
      hints: [
        'Use the spread operator (...) to create new arrays',
        'The filter method creates a new array without modifying the original',
        'Always provide a key prop when rendering lists'
      ],
      prevLesson: 'components-and-props'
    }
  ]
};
