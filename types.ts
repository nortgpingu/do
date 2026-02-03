
export interface Task {
  id: string;
  content: string;
  completed: boolean;
  isSubTask?: boolean;
}

export interface QuickTask {
  id: string;
  content: string;
  completed: boolean;
}

export interface QuickTasksByDay {
  [dateKey: string]: QuickTask[];
}

export interface Phase {
  id: string;
  title: string;
  dateRange: string;
  tasks: Task[];
  isExpanded: boolean;
  type: 'work' | 'travel';
}

export type AppData = Phase[];
