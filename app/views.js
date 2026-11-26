// views.js — one job: turn state into HTML for each page.
// Each render function returns a string; app.js drops it into #view and
// draws the page's charts afterwards.
import { CATEGORIES, MONTH, TIPS } from './data.js';
import {
  categoryOf, money, moneyShort, totalIncome, totalSpending,
  spentByCategory, budgetStatus, upcomingBills, goalsWithProgress,
} from './store.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function head(title, sub) {
  return `<div class="page-head"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`;
}

function barRow(label, used, limit, color) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  const cls = used > limit ? 'over' : pct > 80 ? 'warn' : '';
  return `<div>
    <div class="bar-row"><span>${esc(label)}</span><span class="money">${money(used)} of ${money(limit)}</span></div>
    <div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><span class="${cls}" style="width:${pct}%"></span></div>
  </div>`;
}

function txRow(t) {
  const cat = categoryOf(t.category);
  const cls = t.amount > 0 ? 'pos' : 'neg';
  const sign = t.amount > 0 ? '+' : '−';
  return `<tr>
    <td>${esc(t.date)}</td>
    <td>${esc(t.description)}</td>
    <td><span class="tag ${esc(t.category)}">${esc(cat.label)}</span></td>
    <td class="num money ${cls}">${sign}${money(Math.abs(t.amount)).slice(1)}</td>
    <td class="num"><button type="button" class="danger" data-delete-tx="${esc(t.id)}">Delete</button></td>
  </tr>`;
}

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spending = totalSpending(state);
  const saved = income - spending;
  const bills = upcomingBills(state).slice(0, 3);
  const goals = goalsWithProgress(state).slice(0, 2);
  const budgets = budgetStatus(state).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const spent = spentByCategory(state);
  const topCats = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] ?? 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  return `${head('Dashboard', MONTH + ' · money in, money out, and what is left')}
  <div class="grid cols-3">
    <section class="card"><div class="stat-label">Income so far</div><div class="stat-value pos">${money(income)}</div><div class="stat-sub">Daniel's salary + Maya's freelance invoices</div></section>
    <section class="card"><div class="stat-label">Spent so far</div><div class="stat-value neg">${money(spending)}</div><div class="stat-sub">${moneyShort(spending / 26)} a day on average</div></section>
    <section class="card"><div class="stat-label">Left to save</div><div class="stat-value">${money(saved)}</div><div class="stat-sub">${Math.round((saved / income) * 100)}% of income kept — target is 20%</div></section>
    <section class="card wide">
      <h2>Where the money went</h2>
      <canvas class="chart" id="chart-spending" height="260" aria-label="Donut chart of spending by category"></canvas>
      <div class="legend">${topCats.map((c) => `<span><i style="background:${c.color}"></i>${esc(c.label)} — ${money(c.value)}</span>`).join('')}</div>
    </section>
    <section class="card">
      <h2>Budgets closest to the limit</h2>
      ${budgets.map((b) => barRow(b.label, b.used, b.limit, b.color)).join('')}
      <p class="small" style="margin-top:.75rem"><a href="#/budget">Open the budget planner →</a></p>
    </section>
    <section class="card">
      <h2>Bills coming up</h2>
      ${bills.map((b) => `<div class="kv"><span>${esc(b.name)}</span><span class="money">${money(b.amount)} · ${b.days <= 1 ? 'due tomorrow' : 'in ' + b.days + ' days'}</span></div>`).join('')}
      <p class="small" style="margin-top:.75rem"><a href="#/bills">All bills &amp; reminders →</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      ${goals.map((g) => `<div style="margin-bottom:.9rem"><div class="goal-head"><strong>${esc(g.name)}</strong><span class="money">${money(g.saved)} / ${money(g.target)}</span></div><div class="bar" style="margin-top:.35rem"><span style="width:${Math.min(100, g.pct)}%"></span></div></div>`).join('')}
      <p class="small"><a href="#/goals">All savings goals →</a></p>
    </section>
    <section class="card wide tip"><strong>Money tip for this week:</strong> ${esc(TIPS[0])}</section>
  </div>`;
}

export function renderTransactions(state, filter = 'all', query = '') {
  const cats = CATEGORIES.filter((c) => c.id !== 'income');
  const rows = state.transactions
    .filter((t) => (filter === 'all' ? true : t.category === filter))
    .filter((t) => (query ? t.description.toLowerCase().includes(query.toLowerCase()) : true))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const shownSpent = rows.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  return `${head('Transactions', 'Every dollar in and out — add a new one below, filter by category, or delete a mistake')}
  <div class="grid">
    <section class="card wide">
      <h2>Add a transaction</h2>
      <form class="add-form" id="add-tx-form">
        <label>Date<input type="date" name="date" value="2026-11-27" required></label>
        <label>Description<input type="text" name="description" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></label>
        <label>Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
        <label>Amount ($) — negative for spending<input type="number" name="amount" step="0.01" placeholder="-45.00" required></label>
        <div><button type="submit">Add transaction</button></div>
      </form>
      <p class="small muted">Tip: enter spending as a negative number, income as a positive one. It is saved in this browser right away.</p>
    </section>
    <section class="card wide">
      <div class="toolbar">
        <label>Category filter
          <select id="tx-filter">
            <option value="all">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === filter ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}
          </select>
        </label>
        <label>Search description
          <input type="search" id="tx-search" placeholder="e.g. GreenMart" value="${esc(query)}">
        </label>
        <span class="muted small">${rows.length} transactions · ${money(shownSpent)} spent in this view</span>
      </div>
      ${rows.length ? `<table>
        <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${rows.map(txRow).join('')}</tbody>
      </table>` : '<p class="empty">No transactions match this filter yet.</p>'}
    </section>
  </div>`;
}

export function renderBudget(state) {
  const budgets = budgetStatus(state);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const over = budgets.filter((b) => b.used > b.limit);
  return `${head('Budget planner', MONTH + ' · set a limit per category and watch it fill up')}
  <div class="grid cols-3">
    <section class="card"><div class="stat-label">Total planned</div><div class="stat-value">${money(totalLimit)}</div><div class="stat-sub">Across ${budgets.length} categories</div></section>
    <section class="card"><div class="stat-label">Spent against plan</div><div class="stat-value">${money(totalUsed)}</div><div class="stat-sub">${Math.round((totalUsed / totalLimit) * 100)}% of the plan used</div></section>
    <section class="card"><div class="stat-label">Still in the plan</div><div class="stat-value pos">${money(totalLimit - totalUsed)}</div><div class="stat-sub">${over.length ? over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + ' over budget — see below' : 'No category over budget'}</div></section>
    <section class="card wide">
      <h2>Category budgets</h2>
      <div class="grid cols-2">${budgets.map((b) => `<div>
        <div class="bar-row"><span><strong>${esc(b.label)}</strong></span><span class="money">${money(b.used)} of ${money(b.limit)} · ${Math.round(b.pct)}%</span></div>
        <div class="bar"><span class="${b.used > b.limit ? 'over' : b.pct > 80 ? 'warn' : ''}" style="width:${Math.min(100, b.pct)}%"></span></div>
        <p class="small ${b.left < 0 ? 'neg' : 'muted'}" style="margin-top:.3rem">${b.left < 0 ? money(-b.left) + ' over — trim this category or move money from Fun.' : money(b.left) + ' left for the rest of the month.'}</p>
      </div>`).join('')}</div>
    </section>
    <section class="card wide">
      <h2>Change a budget limit</h2>
      <form class="add-form" id="edit-budget-form">
        <label>Category<select name="category">${budgets.map((b) => `<option value="${b.category}">${esc(b.label)}</option>`).join('')}</select></label>
        <label>New monthly limit ($)<input type="number" name="limit" min="0" step="10" value="950" required></label>
        <div><button type="submit">Save new limit</button></div>
      </form>
    </section>
  </div>`;
}

export function renderBills(state) {
  const bills = upcomingBills(state);
  const dueSoon = bills.filter((b) => b.days <= 7);
  const totalDue = bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid);
  return `${head('Bills & reminders', 'What is due, when, and what is already paid — tick a bill off when you pay it')}
  <div class="grid cols-3">
    <section class="card"><div class="stat-label">Due in the next 7 days</div><div class="stat-value">${dueSoon.length} bills</div><div class="stat-sub">${money(dueSoon.reduce((s, b) => s + b.amount, 0))} to pay this week</div></section>
    <section class="card"><div class="stat-label">All unpaid bills</div><div class="stat-value">${money(totalDue)}</div><div class="stat-sub">${bills.length} bills still open</div></section>
    <section class="card"><div class="stat-label">Already paid</div><div class="stat-value pos">${paid.length} bills</div><div class="stat-sub">${money(paid.reduce((s, b) => s + b.amount, 0))} paid this cycle</div></section>
    <section class="card wide">
      <h2>Upcoming bills</h2>
      ${bills.map((b) => `<div class="bill">
        <div><strong>${esc(b.name)}</strong><div class="small muted">${esc(b.recurring)} · due ${esc(b.due)}</div></div>
        <div style="display:flex;gap:.75rem;align-items:center">
          ${b.days < 0 ? '<span class="due-overdue">Overdue</span>' : b.days <= 3 ? '<span class="due-soon">Due soon</span>' : '<span class="muted small">in ' + b.days + ' days</span>'}
          <span class="money">${money(b.amount)}</span>
          <button type="button" class="small" data-pay-bill="${esc(b.id)}">Mark paid</button>
        </div>
      </div>`).join('') || '<p class="empty">No unpaid bills — everything is settled.</p>'}
    </section>
    ${paid.length ? `<section class="card wide"><h2>Paid</h2>${paid.map((b) => `<div class="kv"><span>${esc(b.name)}</span><span class="money pos">${money(b.amount)} · paid</span></div>`).join('')}</section>` : ''}
    <section class="card wide">
      <h2>Add a bill</h2>
      <form class="add-form" id="add-bill-form">
        <label>Bill name<input type="text" name="name" placeholder="e.g. Gym membership" required maxlength="60"></label>
        <label>Amount ($)<input type="number" name="amount" min="0" step="0.01" placeholder="35.00" required></label>
        <label>Due date<input type="date" name="due" value="2026-12-01" required></label>
        <label>Repeats<select name="recurring"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select></label>
        <div><button type="submit">Add bill</button></div>
      </form>
    </section>
  </div>`;
}

export function renderGoals(state) {
  const goals = goalsWithProgress(state);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  return `${head('Savings goals', 'Four things the family is saving for — add money to a goal as you save it')}
  <div class="grid cols-3">
    <section class="card"><div class="stat-label">Saved across all goals</div><div class="stat-value pos">${money(totalSaved)}</div><div class="stat-sub">of ${money(totalTarget)} total target</div></section>
    <section class="card"><div class="stat-label">Overall progress</div><div class="stat-value">${Math.round((totalSaved / totalTarget) * 100)}%</div><div class="stat-sub">${money(totalTarget - totalSaved)} still to go</div></section>
    <section class="card"><div class="stat-label">Closest goal</div><div class="stat-value">${Math.round(Math.max(...goals.map((g) => g.pct)))}%</div><div class="stat-sub">${esc([...goals].sort((a, b) => b.pct - a.pct)[0].name)} is nearest the finish</div></section>
    ${goals.map((g) => `<section class="card">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="money">${money(g.saved)} / ${money(g.target)}</span></div>
      <p class="muted small">${esc(g.note)}</p>
      ${barRow('Progress', g.saved, g.target, '')}
      <p class="small" style="margin-top:.5rem">${money(g.remaining)} to go · ${Math.round(g.pct)}% there</p>
      <form class="add-form" data-goal-form="${esc(g.id)}" style="grid-template-columns: 1fr auto;">
        <label>Add savings ($)<input type="number" name="amount" min="1" placeholder="100" required></label>
        <div><button type="submit">Add to goal</button></div>
      </form>
    </section>`).join('')}
  </div>`;
}

export function renderReports(state) {
  const income = totalIncome(state);
  const spending = totalSpending(state);
  const spent = spentByCategory(state);
  const cats = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] ?? 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const top = cats[0];
  return `${head('Reports', 'Six months of income vs spending, and where the November money went')}
  <div class="grid">
    <section class="card wide">
      <h2>Income vs spending — June to November 2026</h2>
      <canvas class="chart" id="chart-trend" height="240" aria-label="Line chart of income and spending over six months"></canvas>
      <div class="legend"><span><i style="background:#1e7a4c"></i>Income</span><span><i style="background:#b3362b"></i>Spending</span></div>
      <p class="small muted">November is the strongest month yet: income ${money(income)} against ${money(spending)} spent, a ${money(income - spending)} surplus.</p>
    </section>
    <section class="card">
      <h2>Spending by category — November</h2>
      <canvas class="chart" id="chart-bars" height="240" aria-label="Bar chart of spending by category"></canvas>
    </section>
    <section class="card">
      <h2>The big numbers</h2>
      <div class="kv"><span>Biggest category</span><span><strong>${esc(top.label)}</strong> — ${money(top.value)} (${Math.round((top.value / spending) * 100)}% of spending)</span></div>
      <div class="kv"><span>Average day</span><span class="money">${moneyShort(spending / 26)}</span></div>
      <div class="kv"><span>Average week</span><span class="money">${moneyShort(spending / 4)}</span></div>
      <div class="kv"><span>Groceries per week</span><span class="money">${moneyShort((spent.food ?? 0) / 4)}</span></div>
      <div class="kv"><span>Money kept (savings rate)</span><span class="money pos">${Math.round(((income - spending) / income) * 100)}%</span></div>
      <h2 style="margin-top:1rem">Tips from this month</h2>
      ${TIPS.map((t) => `<p class="small">• ${esc(t)}</p>`).join('')}
    </section>
  </div>`;
}
