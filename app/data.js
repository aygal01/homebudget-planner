// HomeBudget seed data — the Prasetyo household, November 2026.
// Every figure is sample data for the demo; the site lets the household
// edit, add and delete its own records, which then live in localStorage.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2b6cb0' },
  { id: 'food', label: 'Food & groceries', color: '#b7791f' },
  { id: 'transport', label: 'Transport', color: '#6b4fa1' },
  { id: 'bills', label: 'Bills & utilities', color: '#b3362b' },
  { id: 'kids', label: 'Kids & school', color: '#92400e' },
  { id: 'health', label: 'Health', color: '#1e7a4c' },
  { id: 'fun', label: 'Fun & eating out', color: '#9d174d' },
  { id: 'income', label: 'Income', color: '#1e7a4c' },
];

export const MONTH = 'November 2026';

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Daniel — salary, Northwind Logistics', category: 'income', amount: 5200 },
  { id: 't02', date: '2026-11-01', description: 'Mortgage payment', category: 'housing', amount: -1850 },
  { id: 't03', date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'food', amount: -186.40 },
  { id: 't04', date: '2026-11-02', description: 'Electricity — City Power', category: 'bills', amount: -142.75 },
  { id: 't05', date: '2026-11-03', description: 'School lunch money — Sofia & Leo', category: 'kids', amount: -60 },
  { id: 't06', date: '2026-11-03', description: 'Maya — freelance invoice #41, logo design', category: 'income', amount: 940 },
  { id: 't07', date: '2026-11-04', description: 'Petrol — Shell, family car', category: 'transport', amount: -58.20 },
  { id: 't08', date: '2026-11-05', description: 'Internet & TV — FiberOne', category: 'bills', amount: -89 },
  { id: 't09', date: '2026-11-06', description: 'Dentist check-up — Leo', category: 'health', amount: -120 },
  { id: 't10', date: '2026-11-06', description: 'Pizza night — family dinner out', category: 'fun', amount: -46.50 },
  { id: 't11', date: '2026-11-07', description: 'Weekly shop — GreenMart', category: 'food', amount: -204.10 },
  { id: 't12', date: '2026-11-08', description: 'Bus passes — Daniel & Maya', category: 'transport', amount: -96 },
  { id: 't13', date: '2026-11-09', description: 'Water bill — City Water', category: 'bills', amount: -64.30 },
  { id: 't14', date: '2026-11-10', description: 'Sofia — ballet classes, November', category: 'kids', amount: -110 },
  { id: 't15', date: '2026-11-10', description: 'Maya — freelance invoice #42, website banners', category: 'income', amount: 780 },
  { id: 't16', date: '2026-11-11', description: 'Pharmacy — vitamins & cold medicine', category: 'health', amount: -38.90 },
  { id: 't17', date: '2026-11-12', description: 'Weekly shop — GreenMart', category: 'food', amount: -172.85 },
  { id: 't18', date: '2026-11-13', description: 'Car insurance — monthly premium', category: 'transport', amount: -128 },
  { id: 't19', date: '2026-11-13', description: 'Cinema — family movie night', category: 'fun', amount: -52 },
  { id: 't20', date: '2026-11-14', description: 'Home insurance — monthly premium', category: 'housing', amount: -96 },
  { id: 't22', date: '2026-11-15', description: 'Maya — freelance invoice #43, brand kit', category: 'income', amount: 1080 },
  { id: 't23', date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'food', amount: -198.55 },
  { id: 't24', date: '2026-11-17', description: 'Mobile phones — two lines, Family Mobile', category: 'bills', amount: -110 },
  { id: 't25', date: '2026-11-18', description: 'Leo — football boots & kit', category: 'kids', amount: -84.99 },
  { id: 't26', date: '2026-11-18', description: 'Petrol — Shell, family car', category: 'transport', amount: -61.40 },
  { id: 't27', date: '2026-11-19', description: 'Takeaway — Thai, Friday treat', category: 'fun', amount: -38.75 },
  { id: 't28', date: '2026-11-20', description: 'Weekly shop — GreenMart', category: 'food', amount: -211.30 },
  { id: 't29', date: '2026-11-21', description: 'Dog food & vet check — Biscuit', category: 'health', amount: -92.40 },
  { id: 't30', date: '2026-11-22', description: 'Maya — freelance invoice #44, social templates', category: 'income', amount: 620 },
  { id: 't31', date: '2026-11-23', description: 'School trip — Sofia, science museum', category: 'kids', amount: -45 },
  { id: 't32', date: '2026-11-24', description: 'Weekly shop — GreenMart', category: 'food', amount: -189.60 },
  { id: 't33', date: '2026-11-25', description: 'Streaming — movies & music bundle', category: 'fun', amount: -24.99 },
  { id: 't34', date: '2026-11-25', description: 'Gas bill — City Gas', category: 'bills', amount: -78.50 },
  { id: 't35', date: '2026-11-26', description: 'Petrol — Shell, family car', category: 'transport', amount: -55.80 },
  { id: 't36', date: '2026-11-26', description: 'Maya — freelance invoice #45, packaging', category: 'income', amount: 460 },
];

export const SEED_BUDGETS = [
  { category: 'housing', limit: 2050 },
  { category: 'food', limit: 950 },
  { category: 'transport', limit: 520 },
  { category: 'bills', limit: 560 },
  { category: 'kids', limit: 380 },
  { category: 'health', limit: 320 },
  { category: 'fun', limit: 220 },
];

export const SEED_BILLS = [
  { id: 'b01', name: 'Mortgage — First National Bank', amount: 1850, due: '2026-12-01', recurring: 'Monthly', paid: false },
  { id: 'b02', name: 'Electricity — City Power', amount: 148, due: '2026-11-28', recurring: 'Monthly', paid: false },
  { id: 'b03', name: 'Internet & TV — FiberOne', amount: 89, due: '2026-12-05', recurring: 'Monthly', paid: false },
  { id: 'b04', name: 'Mobile phones — Family Mobile', amount: 110, due: '2026-12-10', recurring: 'Monthly', paid: false },
  { id: 'b05', name: 'Water — City Water', amount: 66, due: '2026-12-12', recurring: 'Monthly', paid: false },
  { id: 'b06', name: 'Car insurance — SafeDrive', amount: 128, due: '2026-12-13', recurring: 'Monthly', paid: false },
  { id: 'b07', name: 'Home insurance — SafeHome', amount: 96, due: '2026-12-14', recurring: 'Monthly', paid: false },
  { id: 'b08', name: 'Gas — City Gas', amount: 82, due: '2026-12-18', recurring: 'Monthly', paid: false },
  { id: 'b09', name: 'Sofia — ballet classes', amount: 110, due: '2026-12-10', recurring: 'Monthly', paid: false },
  { id: 'b10', name: 'Streaming bundle', amount: 24.99, due: '2026-12-25', recurring: 'Monthly', paid: false },
];

export const SEED_GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'g02', name: 'Summer holiday — beach trip', target: 3200, saved: 1975, note: 'Two weeks by the coast for the whole family, flights included.' },
  { id: 'g03', name: 'New family car', target: 18000, saved: 6400, note: 'Replace the 2016 hatchback before the next school year.' },
  { id: 'g04', name: 'College fund — Sofia & Leo', target: 25000, saved: 9200, note: 'A little each month, plus birthday money from grandma.' },
];

// Monthly totals for the trend chart (June – November 2026).
export const SEED_HISTORY = [
  { month: 'Jun', income: 7800, spending: 5620 },
  { month: 'Jul', income: 8100, spending: 5980 },
  { month: 'Aug', income: 7950, spending: 6340 },
  { month: 'Sep', income: 8300, spending: 5710 },
  { month: 'Oct', income: 8150, spending: 5890 },
  { month: 'Nov', income: 9080, spending: 4706 },
];

export const TIPS = [
  'Food is $212.80 over its $950 budget this month — swapping the weekly shop to GreenMart’s own-brand range usually saves about $40 a week.',
  'Two takeaways this month cost $85.25. Cooking one extra night a week saves about $180 a month.',
  'The electricity bill is $6 higher than October. A quick check of the water heater timer usually finds the reason.',
];
