const STORAGE_KEY = 'protodo.tasks.v1';

const state = {
  tasks: loadTasks(),
  filter: 'all'
};

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const priorityInput = document.getElementById('priority-input');
const list = document.getElementById('todo-list');
const stats = document.getElementById('task-stats');
const formError = document.getElementById('form-error');
const clearCompletedButton = document.getElementById('clear-completed');
const filterButtons = Array.from(document.querySelectorAll('.filter'));
const itemTemplate = document.getElementById('todo-item-template');

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) {
    formError.textContent = 'Please add a task name before submitting.';
    input.focus();
    return;
  }

  formError.textContent = '';
  state.tasks.unshift({
    id: crypto.randomUUID(),
    title,
    priority: priorityInput.value,
    completed: false,
    createdAt: Date.now()
  });

  form.reset();
  priorityInput.value = 'medium';
  persistAndRender();
});

clearCompletedButton.addEventListener('click', () => {
  state.tasks = state.tasks.filter((task) => !task.completed);
  persistAndRender();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    render();
  });
});

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  render();
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((task) => task && task.id && task.title && task.priority);
  } catch {
    return [];
  }
}

function filteredTasks() {
  switch (state.filter) {
    case 'active':
      return state.tasks.filter((task) => !task.completed);
    case 'completed':
      return state.tasks.filter((task) => task.completed);
    default:
      return state.tasks;
  }
}

function render() {
  list.innerHTML = '';

  const visibleTasks = filteredTasks();

  if (visibleTasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = state.filter === 'completed'
      ? 'No completed tasks yet.'
      : state.filter === 'active'
        ? 'No active tasks. Great work!'
        : 'No tasks yet. Add your first task above.';
    list.appendChild(empty);
  } else {
    visibleTasks.forEach((task) => {
      const node = itemTemplate.content.firstElementChild.cloneNode(true);
      const toggle = node.querySelector('.todo-item__toggle');
      const title = node.querySelector('.todo-item__title');
      const meta = node.querySelector('.todo-item__meta');
      const deleteButton = node.querySelector('.todo-item__delete');

      node.dataset.id = task.id;
      node.classList.toggle('completed', task.completed);

      toggle.checked = task.completed;
      toggle.addEventListener('change', () => {
        task.completed = toggle.checked;
        persistAndRender();
      });

      title.textContent = task.title;
      meta.innerHTML = `Priority: <span class="priority priority--${task.priority}">${capitalize(task.priority)}</span>`;

      deleteButton.addEventListener('click', () => {
        state.tasks = state.tasks.filter((item) => item.id !== task.id);
        persistAndRender();
      });

      list.appendChild(node);
    });
  }

  updateStats();
}

function updateStats() {
  const activeCount = state.tasks.filter((task) => !task.completed).length;
  const completedCount = state.tasks.length - activeCount;
  const taskWord = activeCount === 1 ? 'task' : 'tasks';

  stats.textContent = `${activeCount} ${taskWord} left · ${completedCount} completed`;
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

render();
