
import { Phase } from './types';

export const INITIAL_DATA: Phase[] = [
  {
    id: 'phase-1',
    title: '製作與準備期',
    dateRange: '2/1 - 2/10',
    type: 'work',
    isExpanded: true,
    tasks: [
      { id: 't1-1', content: '縫完至少 15 顆蘋果', completed: false },
      { id: 't1-2', content: '掃描每頁分鏡', completed: false },
      { id: 't1-3', content: '製作蘋果後面的小書', completed: false, isSubTask: true },
      { id: 't1-4', content: '排版新名片', completed: false, isSubTask: true },
      { id: 't1-5', content: '送印名片、頭卡', completed: false },
      { id: 't1-6', content: '送印光創（包含一款新海報）', completed: false },
    ]
  },
  {
    id: 'phase-2',
    title: '大阪放鬆之旅 ✈️',
    dateRange: '2/11 - 2/19',
    type: 'travel',
    isExpanded: true,
    tasks: [
      { id: 't2-1', content: '盡情享受大阪旅行', completed: false },
    ]
  },
  {
    id: 'phase-3',
    title: '後期製作與組裝',
    dateRange: '2/20 - 3/5',
    type: 'work',
    isExpanded: true,
    tasks: [
      { id: 't3-1', content: '做動畫', completed: false },
      { id: 't3-2', content: '組裝大書、中書、小書、蘋果', completed: false },
      { id: 't3-3', content: '買放蘋果的籃子布', completed: false },
      { id: 't3-4', content: '確認新的明信片架子', completed: false },
      { id: 't3-5', content: '做立體蘋果', completed: false },
      { id: 't3-6', content: '做價格牌', completed: false },
    ]
  }
];
