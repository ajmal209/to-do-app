// ── State ──────────────────────────────────────────────
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

// ── Persistence ────────────────────────────────────────
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ── Date / time helpers ────────────────────────────────

// Format a date string like "2026-05-10" → "May 10, 2026"
function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  // Use local time (not UTC) so the date never shifts by timezone
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

// Format a time string like "14:30" → "2:30 PM"
function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// Format an ISO timestamp like "2026-04-30T10:05:00.000Z" → "Apr 30, 2026, 10:05 AM"
function formatCreatedAt(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// Returns true if the task's due date/time is in the past (and the task isn't done)
function isOverdue(task) {
  if (task.done || !task.dueDate) return false;
  const [y, m, d] = task.dueDate.split('-').map(Number);
  let dueDateTime;
  if (task.dueTime) {
    const [h, min] = task.dueTime.split(':').map(Number);
    dueDateTime = new Date(y, m - 1, d, h, min);
  } else {
    // If no time is set, consider the whole day — overdue after end of that day
    dueDateTime = new Date(y, m - 1, d, 23, 59, 59);
  }
  return dueDateTime < new Date();
}

// ── Actions ────────────────────────────────────────────
function addTask(text, dueDate, dueTime) {
  tasks.unshift({
    id:        Date.now(),
    text:      text,
    done:      false,
    createdAt: new Date().toISOString(),  // exact moment the task was added
    dueDate:   dueDate || '',
    dueTime:   dueTime || ''
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) task.done = !task.done;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function clearAllTasks() {
  if (tasks.length === 0) return;
  if (!confirm('Delete all tasks? This cannot be undone.')) return;
  tasks = [];
  saveTasks();
  render();
}

// ── Render ─────────────────────────────────────────────
function render() {
  const list     = document.getElementById('taskList');
  const emptyMsg = document.getElementById('emptyMsg');

  list.innerHTML = '';

  tasks.forEach(task => {
    // ── List item ──
    const li = document.createElement('li');
    li.className = task.done ? 'task done' : 'task';

    // ── Checkbox ──
    const checkbox    = document.createElement('input');
    checkbox.type     = 'checkbox';
    checkbox.checked  = task.done;
    checkbox.id       = `task-${task.id}`;
    checkbox.addEventListener('change', () => toggleTask(task.id));

    // ── Content wrapper (label + meta) ──
    const content   = document.createElement('div');
    content.className = 'task-content';

    // Task text label
    const label      = document.createElement('label');
    label.htmlFor    = checkbox.id;
    label.textContent = task.text;

    // ── Meta row ──
    const meta      = document.createElement('div');
    meta.className  = 'task-meta';

    // Created timestamp
    // Fall back to task.id (which is Date.now()) for tasks saved before this update
    const createdAt  = task.createdAt || new Date(task.id).toISOString();
    const createdSpan = document.createElement('span');
    createdSpan.textContent = 'Created: ' + formatCreatedAt(createdAt);
    meta.appendChild(createdSpan);

    // Due date and time (only shown if a due date was set)
    if (task.dueDate) {
      // Separator dot
      const sep       = document.createElement('span');
      sep.className   = 'meta-sep';
      sep.textContent = '·';

      // Due date text, optionally with time
      const dueSpan      = document.createElement('span');
      let dueText        = 'Due: ' + formatDate(task.dueDate);
      if (task.dueTime) dueText += ' ' + formatTime(task.dueTime);
      dueSpan.textContent = dueText;

      // Highlight in red if past due and not completed
      if (isOverdue(task)) dueSpan.classList.add('overdue');

      meta.append(sep, dueSpan);
    }

    content.append(label, meta);

    // ── Delete button ──
    const deleteBtn       = document.createElement('button');
    deleteBtn.className   = 'delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.title       = 'Delete task';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, content, deleteBtn);
    list.appendChild(li);
  });

  emptyMsg.style.display   = tasks.length === 0 ? 'block' : 'none';
  document.getElementById('listFooter').style.display = tasks.length > 0 ? 'flex' : 'none';
}

// ── Form handler ───────────────────────────────────────
document.getElementById('addForm').addEventListener('submit', e => {
  e.preventDefault();

  const input     = document.getElementById('taskInput');
  const dateInput = document.getElementById('dueDateInput');
  const timeInput = document.getElementById('dueTimeInput');

  const text = input.value.trim();
  if (!text) return;

  addTask(text, dateInput.value, timeInput.value);

  // Clear all fields after adding
  input.value     = '';
  dateInput.value = '';
  timeInput.value = '';
  input.focus();
});

// ── Clear all handler ──────────────────────────────────
document.getElementById('clearAllBtn').addEventListener('click', clearAllTasks);

// ── Init ───────────────────────────────────────────────
render();
