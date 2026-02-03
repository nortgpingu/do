
import React, { useState, useEffect, useMemo } from 'react';
import { Phase, Task, QuickTask, QuickTasksByDay } from './types';
import { INITIAL_DATA } from './constants';
import { PlusIcon, CheckIcon, TrashIcon } from './components/Icons';

const App: React.FC = () => {
  // 穩定的儲存 Key
  const STORAGE_KEY_PHASES = 'apple_planner_phases_v1_stable';
  const STORAGE_KEY_QUICK = 'apple_planner_quick_v1_stable';
  const STORAGE_KEY_UI = 'apple_planner_ui_v1_stable';

  const getDateKey = (date: Date) => date.toISOString().split('T')[0];

  // 1. 長期進度資料
  const [phases, setPhases] = useState<Phase[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PHASES);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  // 2. 近日行程資料
  const [quickTasks, setQuickTasks] = useState<QuickTasksByDay>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_QUICK);
    return saved ? JSON.parse(saved) : {};
  });

  // 3. UI 狀態
  const [isQuickRecordExpanded, setIsQuickRecordExpanded] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_UI);
    return saved ? JSON.parse(saved).mainExpanded : true;
  });

  const [expandedIndices, setExpandedIndices] = useState<{ [key: number]: boolean }>({
    0: true, // 今天預設打開
    1: false,
    2: false
  });

  const [newQuickTaskInputs, setNewQuickTaskInputs] = useState<{ [key: string]: string }>({});
  const [newTaskContent, setNewTaskContent] = useState<{ [key: string]: string }>({});

  // 儲存邏輯
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PHASES, JSON.stringify(phases));
  }, [phases]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_QUICK, JSON.stringify(quickTasks));
  }, [quickTasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_UI, JSON.stringify({ mainExpanded: isQuickRecordExpanded }));
  }, [isQuickRecordExpanded]);

  // 計算未來三天的日期
  const dayConfigs = useMemo(() => {
    const labels = ["今天", "明天", "後天"];
    const weekdays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
    
    return [0, 1, 2].map(offset => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const key = getDateKey(d);
      return {
        index: offset,
        key,
        label: labels[offset],
        subLabel: `${d.getMonth() + 1}/${d.getDate()} (${weekdays[d.getDay()]})`,
        isToday: offset === 0
      };
    });
  }, []);

  // 找出「延期任務」：過去日期且未完成
  const overdueTasks = useMemo(() => {
    const todayKey = getDateKey(new Date());
    const overdue: QuickTask[] = [];
    
    Object.keys(quickTasks).forEach(dateKey => {
      if (dateKey < todayKey) {
        quickTasks[dateKey].forEach(task => {
          if (!task.completed) {
            overdue.push({ ...task, content: `[延期] ${task.content}` });
          }
        });
      }
    });
    return overdue;
  }, [quickTasks]);

  const addQuickTask = (dateKey: string, index: number) => {
    const content = newQuickTaskInputs[dateKey];
    if (!content?.trim()) return;
    
    const newTask: QuickTask = {
      id: Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      completed: false,
    };
    
    setQuickTasks(prev => ({
      ...prev,
      [dateKey]: [newTask, ...(prev[dateKey] || [])]
    }));
    
    setNewQuickTaskInputs(prev => ({ ...prev, [dateKey]: '' }));
    setExpandedIndices(prev => ({ ...prev, [index]: true }));
  };

  const toggleQuickTask = (id: string) => {
    let updatedTasks = { ...quickTasks };
    Object.keys(updatedTasks).forEach(key => {
      updatedTasks[key] = updatedTasks[key].map(t => 
        t.id === id ? { ...t, completed: !t.completed } : t
      );
    });
    setQuickTasks(updatedTasks);
  };

  const deleteQuickTask = (id: string) => {
    let updatedTasks = { ...quickTasks };
    Object.keys(updatedTasks).forEach(key => {
      updatedTasks[key] = updatedTasks[key].filter(t => t.id !== id);
    });
    setQuickTasks(updatedTasks);
  };

  const toggleTask = (phaseId: string, taskId: string) => {
    setPhases(prev => prev.map(phase => {
      if (phase.id !== phaseId) return phase;
      return {
        ...phase,
        tasks: phase.tasks.map(task => 
          task.id === taskId ? { ...task, completed: !task.completed } : task
        )
      };
    }));
  };

  const addTask = (phaseId: string) => {
    const content = newTaskContent[phaseId];
    if (!content?.trim()) return;

    setPhases(prev => prev.map(phase => {
      if (phase.id !== phaseId) return phase;
      return {
        ...phase,
        tasks: [...phase.tasks, {
          id: Math.random().toString(36).substr(2, 9),
          content: content.trim(),
          completed: false,
          isSubTask: content.trim().startsWith('·')
        }]
      };
    }));
    setNewTaskContent({ ...newTaskContent, [phaseId]: '' });
  };

  return (
    <div className="min-h-screen pb-20 bg-[#f8f7f5] text-gray-900">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight">要做的事</h1>
          <div className="bg-rose-100 text-rose-700 px-5 py-1.5 rounded-full text-base font-bold">
            2026 計畫
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8">
        <div className="space-y-12">
          
          {/* 近日行程區塊 */}
          <section className="space-y-5">
            <div 
              className="flex items-center justify-between px-2 cursor-pointer select-none group"
              onClick={() => setIsQuickRecordExpanded(!isQuickRecordExpanded)}
            >
              <div className="flex items-center gap-3">
                <span className={`w-2.5 h-8 rounded-full transition-colors ${isQuickRecordExpanded ? 'bg-rose-500' : 'bg-gray-300'}`}></span>
                <h2 className="text-xl font-black text-gray-800">近日行程 (3天內)</h2>
              </div>
              <span className="text-xs text-gray-400 font-bold uppercase bg-gray-100 px-3 py-1 rounded-md">
                {isQuickRecordExpanded ? '收合全部' : '點擊展開'}
              </span>
            </div>
            
            {isQuickRecordExpanded && (
              <div className="space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-300">
                {dayConfigs.map(({ index, key, label, subLabel, isToday }) => {
                  const tasksForDay = quickTasks[key] || [];
                  const displayTasks = isToday ? [...overdueTasks, ...tasksForDay] : tasksForDay;

                  return (
                    <div 
                      key={key} 
                      className={`rounded-2xl border-2 overflow-hidden transition-all ${
                        isToday 
                          ? 'bg-white border-rose-200 shadow-md shadow-rose-100/30' 
                          : 'bg-white/90 border-gray-100 shadow-sm'
                      }`}
                    >
                      <div 
                        className={`px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50/50 transition-colors ${isToday ? 'bg-rose-50/20' : 'bg-gray-50/20'}`}
                        onClick={() => setExpandedIndices(prev => ({ ...prev, [index]: !prev[index] }))}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`text-xl font-black ${isToday ? 'text-rose-600' : 'text-gray-900'}`}>{label}</span>
                          <span className="text-base text-gray-400 font-bold">{subLabel}</span>
                          {displayTasks.filter(t => !t.completed).length > 0 && (
                            <span className={`text-xs px-3 py-0.5 rounded-full font-black ${isToday ? 'bg-rose-500 text-white' : 'bg-gray-700 text-white'}`}>
                              {displayTasks.filter(t => !t.completed).length} 待辦
                            </span>
                          )}
                        </div>
                        <div className={`text-gray-300 transition-transform duration-300 ${expandedIndices[index] ? 'rotate-180' : ''}`}>
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>

                      {expandedIndices[index] && (
                        <div className="p-5 pt-3 space-y-5">
                          <div className="relative flex items-center">
                            <input 
                              type="text" 
                              placeholder={`在${label}新增具體行程...`}
                              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-5 py-3.5 text-lg font-bold focus:ring-4 focus:ring-rose-50 focus:border-rose-200 outline-none transition-all placeholder:text-gray-300"
                              value={newQuickTaskInputs[key] || ''}
                              onChange={(e) => setNewQuickTaskInputs({ ...newQuickTaskInputs, [key]: e.target.value })}
                              onKeyDown={(e) => e.key === 'Enter' && addQuickTask(key, index)}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <button 
                              onClick={(e) => { e.stopPropagation(); addQuickTask(key, index); }}
                              className="absolute right-3.5 bg-white text-rose-500 hover:bg-rose-500 hover:text-white p-2.5 rounded-lg transition-all shadow-sm"
                            >
                              <PlusIcon />
                            </button>
                          </div>

                          <div className="space-y-2">
                            {displayTasks.map((task) => (
                              <div 
                                key={task.id} 
                                className="group flex items-center gap-4 p-3.5 rounded-xl transition-all hover:bg-gray-50"
                              >
                                <button 
                                  onClick={() => toggleQuickTask(task.id)}
                                  className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                                    task.completed 
                                      ? 'bg-rose-500 border-rose-500 text-white shadow-sm' 
                                      : 'border-gray-200 text-transparent hover:border-rose-300'
                                  }`}
                                >
                                  <CheckIcon />
                                </button>
                                
                                <span className={`flex-grow text-xl leading-relaxed transition-all ${
                                  task.completed ? 'text-gray-300 line-through font-medium' : 'text-gray-800 font-bold'
                                }`}>
                                  {task.content}
                                </span>

                                <button 
                                  onClick={() => deleteQuickTask(task.id)}
                                  className="opacity-0 group-hover:opacity-100 text-gray-200 hover:text-rose-500 p-1.5 transition-all"
                                >
                                  <TrashIcon />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 長期進度區塊 */}
          <section className="space-y-6">
            <div className="px-2">
              <h2 className="text-xl font-black flex items-center gap-3 text-gray-800">
                <span className="w-2.5 h-8 bg-gray-300 rounded-full"></span>
                長期工作進度
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {phases.map((phase) => {
                const isTravel = phase.type === 'travel';

                return (
                  <div key={phase.id} className="bg-white rounded-[1.5rem] shadow-sm overflow-hidden border-2 border-gray-100 transition-all hover:shadow-lg hover:border-gray-200 flex flex-col">
                    <div className={`p-6 pb-3 ${isTravel ? 'bg-indigo-50/40' : 'bg-gray-50/40'}`}>
                      <span className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-1.5 block">
                        {phase.dateRange}
                      </span>
                      <h3 className={`text-lg font-black ${isTravel ? 'text-indigo-900' : 'text-gray-900'}`}>
                        {phase.title}
                      </h3>
                    </div>

                    <div className="p-6 pt-0 flex-grow">
                      <div className="space-y-1.5 mt-4">
                        {phase.tasks.map((task) => (
                          <div 
                            key={task.id} 
                            className={`group flex items-center gap-4 p-3 rounded-xl transition-all hover:bg-gray-50 ${task.isSubTask ? 'ml-8 bg-gray-50/20' : ''}`}
                          >
                            {!isTravel && (
                              <button 
                                onClick={() => toggleTask(phase.id, task.id)}
                                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                  task.completed 
                                    ? 'bg-rose-500 border-rose-500 text-white shadow-sm' 
                                    : 'border-gray-200 text-transparent hover:border-rose-300'
                                }`}
                              >
                                <CheckIcon />
                              </button>
                            )}
                            
                            <span className={`flex-grow text-base leading-snug ${
                              !isTravel && task.completed ? 'text-gray-300 line-through font-medium' : 'text-gray-700 font-bold'
                            }`}>
                              {task.content}
                            </span>

                            <button 
                              onClick={() => {
                                setPhases(prev => prev.map(p => p.id === phase.id ? { ...p, tasks: p.tasks.filter(t => t.id !== task.id) } : p));
                              }}
                              className="opacity-0 group-hover:opacity-100 text-gray-200 hover:text-rose-500 p-1.5 transition-all"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="px-6 pb-6 mt-auto">
                      <div className="flex gap-2.5">
                        <input 
                          type="text" 
                          placeholder="新增項目..."
                          className="flex-grow bg-gray-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm focus:bg-white focus:border-rose-100 outline-none transition-all placeholder:text-gray-300 font-bold"
                          value={newTaskContent[phase.id] || ''}
                          onChange={(e) => setNewTaskContent({ ...newTaskContent, [phase.id]: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && addTask(phase.id)}
                        />
                        <button 
                          onClick={() => addTask(phase.id)}
                          className="bg-white border-2 border-gray-100 text-gray-400 hover:bg-rose-500 hover:text-white p-3 rounded-xl transition-all shadow-sm"
                        >
                          <PlusIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
