// store.js — one job: hold the household's data, load it, save it, total it.
// Data lives in localStorage so the household's edits survive a reload;
// the first visit seeds it from data.js.
import {
  CATEGORIES,
  SEED_TRANSACTIONS,
  SEED_BUDGETS,
  SEED_BILLS,
  SEED_GOALS,
  SEED_HISTORY,
} from './data.js';

const KEY = 'homebudget-prasetyo-v1';

function seed() {
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    budgets: structuredClone(SEED_BUDGETS),
    bills: structuredClone(SEED_BILLS),
    goals: structuredClone(SEED_GOALS),
    history: structuredClone(SEED_HISTORY),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works in memory.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return seed();
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, label: id, color: '#5d6f66' };
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
}

export function totalIncome(state) {
  return state.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
}

export function totalSpending(state) {
  return state.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) {
    if (t.amount >= 0) continue;
    out[t.category] = (out[t.category] ?? 0) + -t.amount;
  }
  return out;
}

export function budgetStatus(state) {
  const spent = spentByCategory(state);
  return state.budgets.map((b) => {
    const used = spent[b.category] ?? 0;
    return {
      ...b,
      label: categoryOf(b.category).label,
      color: categoryOf(b.category).color,
      used,
      left: b.limit - used,
      pct: b.limit > 0 ? (used / b.limit) * 100 : 0,
    };
  });
}

export function upcomingBills(state, today = new Date('2026-11-27T09:00:00')) {
  return state.bills
    .filter((b) => !b.paid)
    .map((b) => {
      const due = new Date(b.due + 'T00:00:00');
      const days = Math.round((due - today) / 86400000);
      return { ...b, days };
    })
    .sort((a, b) => a.days - b.days);
}

export function goalsWithProgress(state) {
  return state.goals.map((g) => ({
    ...g,
    pct: g.target > 0 ? (g.saved / g.target) * 100 : 0,
    remaining: g.target - g.saved,
  }));
}

export function nextId(prefix, items) {
  return prefix + String(items.length + 1).padStart(2, '0') + '-' + Date.now().toString(36);
}
