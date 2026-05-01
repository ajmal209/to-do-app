// ── State ──────────────────────────────────────────────
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

// ── Persistence ────────────────────────────────────────
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ── Actions ────────────────────────────────────────────
function addTask(text) {
  tasks.unshift({ id: Date.now(), text, done: false });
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

// ── Render ─────────────────────────────────────────────
function render() {
  const list     = document.getElementById('taskList');
  const emptyMsg = document.getElementById('emptyMsg');

  list.innerHTML = '';

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = task.done ? 'task done' : 'task';

    const checkbox = document.createElement('input');
    checkbox.type    = 'checkbox';
    checkbox.checked = task.done;
    checkbox.id      = `task-${task.id}`;
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const label = document.createElement('label');
    label.htmlFor     = checkbox.id;
    label.textContent = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className   = 'delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.title       = 'Delete task';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, label, deleteBtn);
    list.appendChild(li);
  });

  emptyMsg.style.display = tasks.length === 0 ? 'block' : 'none';
}

// ── Form handler ───────────────────────────────────────
document.getElementById('addForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('taskInput');
  const text  = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = '';
  input.focus();
});

// ── Init ───────────────────────────────────────────────
render();
