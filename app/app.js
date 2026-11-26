// app.js — one job: wire the site together.
// It routes hash links to views, draws the page's charts, and handles
// every form and button (add/delete transaction, edit budget, pay a bill,
// add to a goal, reset the demo).
import { CATEGORIES, SEED_HISTORY } from './data.js';
import {
  loadState, saveState, resetState, categoryOf,
  spentByCategory, totalIncome, totalSpending, nextId,
} from './store.js';
import { drawBars, drawDonut, drawLines } from './charts.js';
import {
  renderDashboard, renderTransactions, renderBudget,
  renderBills, renderGoals, renderReports,
} from './views.js';

const view = document.getElementById('view');
let state = loadState();
let txFilter = 'all';
let txQuery = '';

function drawCharts(route) {
  if (route === 'dashboard') {
    const canvas = document.getElementById('chart-spending');
    if (canvas) {
      const spent = spentByCategory(state);
      const slices = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] ?? 0) > 0)
        .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }));
      drawDonut(canvas, slices);
    }
  }
  if (route === 'reports') {
    const trend = document.getElementById('chart-trend');
    if (trend) {
      drawLines(trend, [
        { label: 'Income', color: '#1e7a4c', values: SEED_HISTORY.map((h) => h.income) },
        { label: 'Spending', color: '#b3362b', values: SEED_HISTORY.map((h) => h.spending) },
      ], SEED_HISTORY.map((h) => h.month));
    }
    const bars = document.getElementById('chart-bars');
    if (bars) {
      const spent = spentByCategory(state);
      const rows = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] ?? 0) > 0)
        .map((c) => ({ label: c.label.split(' ')[0], value: spent[c.id], color: c.color }))
        .sort((a, b) => b.value - a.value);
      drawBars(bars, rows);
    }
  }
}

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const known = ['dashboard', 'transactions', 'budget', 'bills', 'goals', 'reports'];
  return known.includes(hash) ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  if (route === 'dashboard') view.innerHTML = renderDashboard(state);
  else if (route === 'transactions') view.innerHTML = renderTransactions(state, txFilter, txQuery);
  else if (route === 'budget') view.innerHTML = renderBudget(state);
  else if (route === 'bills') view.innerHTML = renderBills(state);
  else if (route === 'goals') view.innerHTML = renderGoals(state);
  else view.innerHTML = renderReports(state);
  drawCharts(route);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

view.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'add-tx-form') {
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount === 0) return;
    state.transactions.push({
      id: nextId('t', state.transactions),
      date: String(data.get('date') || '2026-11-27'),
      description: String(data.get('description') || '').trim(),
      category: String(data.get('category') || 'food'),
      amount,
    });
    rerender();
  } else if (form.id === 'edit-budget-form') {
    const limit = Number(data.get('limit'));
    const row = state.budgets.find((b) => b.category === String(data.get('category')));
    if (row && Number.isFinite(limit) && limit >= 0) row.limit = limit;
    rerender();
  } else if (form.id === 'add-bill-form') {
    state.bills.push({
      id: nextId('b', state.bills),
      name: String(data.get('name') || '').trim(),
      amount: Number(data.get('amount')) || 0,
      due: String(data.get('due') || '2026-12-01'),
      recurring: String(data.get('recurring') || 'Monthly'),
      paid: false,
    });
    rerender();
  } else if (form.dataset.goalForm) {
    const goal = state.goals.find((g) => g.id === form.dataset.goalForm);
    const amount = Number(data.get('amount'));
    if (goal && Number.isFinite(amount) && amount > 0) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
    }
    rerender();
  }
});

view.addEventListener('click', (event) => {
  const deleteBtn = event.target.closest('[data-delete-tx]');
  if (deleteBtn) {
    state.transactions = state.transactions.filter((t) => t.id !== deleteBtn.dataset.deleteTx);
    rerender();
    return;
  }
  const payBtn = event.target.closest('[data-pay-bill]');
  if (payBtn) {
    const bill = state.bills.find((b) => b.id === payBtn.dataset.payBill);
    if (bill) bill.paid = true;
    rerender();
  }
});

view.addEventListener('change', (event) => {
  if (event.target.id === 'tx-filter') {
    txFilter = event.target.value;
    render();
  }
});

view.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    txQuery = event.target.value;
    // Re-render only the table area would be nicer; a full re-render
    // keeps the code small and the filter honest.
    const pos = event.target.selectionStart;
    render();
    const again = document.getElementById('tx-search');
    if (again) {
      again.focus();
      again.setSelectionRange(pos, pos);
    }
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  state = resetState();
  txFilter = 'all';
  txQuery = '';
  rerender();
});

window.addEventListener('hashchange', render);
render();
