// ============================================================
// STATE
// ============================================================
const STORAGE_KEY = 'doitx_tasks';
const THEME_KEY   = 'doitx_theme';

let tasks        = [];
let editingId    = null;
let pendingDeleteId = null;
let currentFilter   = 'all';
let searchQuery     = '';

// ============================================================
// DOM REFERENCES
// ============================================================
const taskForm       = document.getElementById('taskForm');
const titleInput     = document.getElementById('taskTitle');
const descInput      = document.getElementById('taskDesc');
const dueDateInput   = document.getElementById('taskDueDate');
const priorityInput  = document.getElementById('taskPriority');
const categoryInput  = document.getElementById('taskCategory');
const submitBtn      = document.getElementById('submitBtn');
const submitBtnText  = document.getElementById('submitBtnText');
const formTitle      = document.getElementById('formTitle');
const formIcon       = document.getElementById('formIcon');
const cancelEditBtn  = document.getElementById('cancelEditBtn');

const searchInput    = document.getElementById('searchInput');
const filterTabs     = document.querySelectorAll('.ftab');

const taskGrid       = document.getElementById('taskGrid');
const emptyState     = document.getElementById('emptyState');
const taskCounter    = document.getElementById('taskCounter');
const counterText    = document.getElementById('counterText');
const statAllNum     = document.getElementById('statAllNum');
const statPendingNum = document.getElementById('statPendingNum');
const statCompletedNum = document.getElementById('statCompletedNum');

const darkModeToggle = document.getElementById('darkModeToggle');
const themeIcon      = document.getElementById('themeIcon');
const exportBtn      = document.getElementById('exportBtn');
const toast          = document.getElementById('toast');
const modalOverlay   = document.getElementById('modalOverlay');
const cancelDeleteBtn  = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// ============================================================
// INIT
// ============================================================
function init() {
  loadTheme();
  loadTasks();
  setMinDate();
  renderTasks();
  bindEvents();
}

// ============================================================
// THEME  — uses body class (dark-mode / light-mode)
// ============================================================
function loadTheme() {
  var saved = localStorage.getItem(THEME_KEY) || 'light-mode';
  applyTheme(saved);
}

function applyTheme(mode) {
  var body = document.body;
  if (mode === 'dark') {
    body.classList.remove('light-mode');
    body.classList.add('dark-mode');
    themeIcon.className = 'fa-solid fa-sun';
    localStorage.setItem(THEME_KEY, 'dark');
  } else {
    body.classList.remove('dark-mode');
    body.classList.add('light-mode');
    themeIcon.className = 'fa-solid fa-moon';
    localStorage.setItem(THEME_KEY, 'light');
  }
}

function toggleTheme() {
  var isDark = document.body.classList.contains('dark-mode');
  applyTheme(isDark ? 'light' : 'dark');
}

// ============================================================
// LOCAL STORAGE
// ============================================================
function loadTasks() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(tasks)) tasks = [];
  } catch (e) {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ============================================================
// DATE — set min to today so past dates are blocked
// ============================================================
function setMinDate() {
  var today = getTodayString();
  dueDateInput.setAttribute('min', today);
}

function getTodayString() {
  var d = new Date();
  var y = d.getFullYear();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var dd = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + dd;
}

// ============================================================
// SANITISE (XSS prevention)
// ============================================================
function sanitise(str) {
  var div = document.createElement('div');
  div.textContent = str.trim();
  return div.innerHTML;
}

function decodeEntities(str) {
  var div = document.createElement('div');
  div.innerHTML = str;
  return div.textContent;
}

// ============================================================
// VALIDATION
// ============================================================
function validateForm() {
  clearErrors();
  var valid = true;
  var title   = titleInput.value.trim();
  var dueDate = dueDateInput.value;
  var today   = getTodayString();

  // Title check
  if (!title) {
    showError('titleError', 'Task title is required.');
    titleInput.classList.add('error');
    valid = false;
  } else if (title.length < 3) {
    showError('titleError', 'Title must be at least 3 characters.');
    titleInput.classList.add('error');
    valid = false;
  } else {
    // Duplicate check (skip current task if editing)
    var duplicate = tasks.find(function(t) {
      return t.title.toLowerCase() === title.toLowerCase() && t.id !== editingId;
    });
    if (duplicate) {
      showError('titleError', 'A task with this title already exists.');
      titleInput.classList.add('error');
      valid = false;
    }
  }

  // Date check
  if (!dueDate) {
    showError('dateError', 'Please select a due date.');
    dueDateInput.classList.add('error');
    valid = false;
  } else if (dueDate < today) {
    showError('dateError', 'Due date cannot be in the past.');
    dueDateInput.classList.add('error');
    valid = false;
  }

  return valid;
}

function showError(id, msg) {
  document.getElementById(id).textContent = msg;
}

function clearErrors() {
  document.getElementById('titleError').textContent = '';
  document.getElementById('dateError').textContent  = '';
  titleInput.classList.remove('error');
  dueDateInput.classList.remove('error');
}

// ============================================================
// CRUD
// ============================================================
function createTask() {
  var task = {
    id:          Date.now().toString(),
    title:       sanitise(titleInput.value),
    description: sanitise(descInput.value),
    dueDate:     dueDateInput.value,
    priority:    priorityInput.value,
    category:    categoryInput.value,
    completed:   false,
    createdAt:   new Date().toISOString()
  };
  tasks.unshift(task);
  saveTasks();
  showToast('Task added! 🔥', 'success');
  resetForm();
  renderTasks();
}

function updateTask() {
  var idx = tasks.findIndex(function(t) { return t.id === editingId; });
  if (idx === -1) return;
  tasks[idx] = Object.assign({}, tasks[idx], {
    title:       sanitise(titleInput.value),
    description: sanitise(descInput.value),
    dueDate:     dueDateInput.value,
    priority:    priorityInput.value,
    category:    categoryInput.value,
    updatedAt:   new Date().toISOString()
  });
  saveTasks();
  showToast('Task updated!', 'info');
  resetForm();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function(t) { return t.id !== id; });
  saveTasks();
  showToast('Task deleted.', 'error');
  renderTasks();
}

function toggleComplete(id) {
  var task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

// ============================================================
// FORM HELPERS
// ============================================================
function startEdit(id) {
  var task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;

  editingId = id;
  titleInput.value    = decodeEntities(task.title);
  descInput.value     = decodeEntities(task.description);
  dueDateInput.value  = task.dueDate;
  priorityInput.value = task.priority;
  categoryInput.value = task.category;

  formTitle.textContent         = 'Edit Task';
  formIcon.className            = 'fa-solid fa-pen-to-square';
  submitBtnText.textContent     = 'Save Changes';
  cancelEditBtn.style.display   = 'inline-flex';

  // Scroll to form
  document.querySelector('.left-col').scrollIntoView({ behavior: 'smooth', block: 'start' });
  titleInput.focus();
  clearErrors();
}

function resetForm() {
  taskForm.reset();
  editingId                     = null;
  formTitle.textContent         = 'New Task';
  formIcon.className            = 'fa-solid fa-plus';
  submitBtnText.textContent     = 'Drop it in';
  cancelEditBtn.style.display   = 'none';
  // Re-apply min date after reset
  setMinDate();
  clearErrors();
}

// ============================================================
// RENDER
// ============================================================
function renderTasks() {
  var filtered = tasks.slice();

  // Filter
  if (currentFilter === 'pending') {
    filtered = filtered.filter(function(t) { return !t.completed; });
  } else if (currentFilter === 'completed') {
    filtered = filtered.filter(function(t) { return t.completed; });
  }

  // Search
  if (searchQuery) {
    var q = searchQuery.toLowerCase();
    filtered = filtered.filter(function(t) {
      return t.title.toLowerCase().indexOf(q) !== -1;
    });
  }

  // Stats
  updateStats();

  // Render
  if (filtered.length === 0) {
    taskGrid.innerHTML = '';
    emptyState.classList.add('show');
    var sub = emptyState.querySelector('.empty-sub');
    if (searchQuery || currentFilter !== 'all') {
      sub.textContent = 'No tasks match your filter or search.';
    } else {
      sub.textContent = 'Add your first task and start the grind 🔥';
    }
  } else {
    emptyState.classList.remove('show');
    taskGrid.innerHTML = filtered.map(buildCard).join('');
    attachCardEvents();
  }
}

function buildCard(task) {
  var today    = getTodayString();
  var overdue  = !task.completed && task.dueDate < today;
  var dateStr  = formatDate(task.dueDate);
  var title    = decodeEntities(task.title);
  var desc     = decodeEntities(task.description);
  var checked  = task.completed ? 'checked' : '';
  var priClass = 'p-' + task.priority;
  var overdueClass = overdue ? 'overdue' : '';
  var overdueText  = overdue ? ' · Overdue!' : '';

  return '<article class="task-card ' + (task.completed ? 'completed' : '') + '" data-id="' + task.id + '" data-priority="' + task.priority + '" role="listitem">' +
    '<div class="task-checkbox ' + checked + '" data-action="toggle" data-id="' + task.id + '" role="checkbox" aria-checked="' + task.completed + '" tabindex="0">' +
      (task.completed ? '<i class="fa-solid fa-check"></i>' : '') +
    '</div>' +
    '<div class="task-card-body">' +
      '<div class="task-top">' +
        '<h3 class="task-title">' + title + '</h3>' +
        '<div class="task-actions">' +
          '<button class="task-btn edit" data-action="edit" data-id="' + task.id + '" title="Edit task"><i class="fa-solid fa-pen-to-square"></i></button>' +
          '<button class="task-btn delete" data-action="delete" data-id="' + task.id + '" title="Delete task"><i class="fa-solid fa-trash-can"></i></button>' +
        '</div>' +
      '</div>' +
      (desc ? '<p class="task-desc">' + desc + '</p>' : '') +
      '<div class="task-meta">' +
        '<span class="badge ' + priClass + '">' + priorityLabel(task.priority) + '</span>' +
        '<span class="badge cat">' + categoryLabel(task.category) + '</span>' +
        '<span class="task-date ' + overdueClass + '"><i class="fa-regular fa-calendar"></i> ' + dateStr + overdueText + '</span>' +
      '</div>' +
    '</div>' +
  '</article>';
}

function attachCardEvents() {
  taskGrid.querySelectorAll('[data-action]').forEach(function(el) {
    el.addEventListener('click', handleCardAction);
    if (el.dataset.action === 'toggle') {
      el.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleComplete(el.dataset.id);
        }
      });
    }
  });
}

function handleCardAction(e) {
  var el     = e.currentTarget;
  var action = el.dataset.action;
  var id     = el.dataset.id;
  if (action === 'toggle') toggleComplete(id);
  if (action === 'edit')   startEdit(id);
  if (action === 'delete') openDeleteModal(id);
}

// ============================================================
// STATS
// ============================================================
function updateStats() {
  var total     = tasks.length;
  var completed = tasks.filter(function(t) { return t.completed; }).length;
  var pending   = total - completed;

  counterText.textContent        = total + ' task' + (total !== 1 ? 's' : '');
  statAllNum.textContent         = total;
  statPendingNum.textContent     = pending;
  statCompletedNum.textContent   = completed;
}

// ============================================================
// DELETE MODAL
// ============================================================
function openDeleteModal(id) {
  pendingDeleteId = id;
  modalOverlay.classList.add('show');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  modalOverlay.classList.remove('show');
}

// ============================================================
// EXPORT
// ============================================================
function exportTasks() {
  if (tasks.length === 0) {
    showToast('No tasks to export!', 'error');
    return;
  }
  var json = JSON.stringify(tasks, null, 2);
  var blob = new Blob([json], { type: 'application/json' });
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement('a');
  a.href = url;
  a.download = 'doitx-tasks-' + getTodayString() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Exported ' + tasks.length + ' task(s)!', 'success');
}

// ============================================================
// TOAST
// ============================================================
var toastTimer;
function showToast(msg, type) {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className   = 'toast show ' + (type || 'info');
  toastTimer = setTimeout(function() {
    toast.classList.remove('show');
  }, 2800);
}

// ============================================================
// HELPERS
// ============================================================
function formatDate(dateStr) {
  if (!dateStr) return '';
  var parts = dateStr.split('-');
  var d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function priorityLabel(p) {
  if (p === 'high')   return 'High';
  if (p === 'medium') return 'Medium';
  return 'Low';
}

function categoryLabel(c) {
  var map = { general: 'General', work: 'Work', personal: 'Personal', learning: 'Learning', health: 'Health' };
  return map[c] || c;
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function bindEvents() {

  // Form submit
  taskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!validateForm()) return;
    if (editingId) {
      updateTask();
    } else {
      createTask();
    }
  });

  // Cancel edit
  cancelEditBtn.addEventListener('click', resetForm);

  // Search
  searchInput.addEventListener('input', function(e) {
    searchQuery = e.target.value.trim();
    renderTasks();
  });

  // Filter tabs
  filterTabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      filterTabs.forEach(function(t) { t.classList.remove('active'); });
      tab.classList.add('active');
      currentFilter = tab.dataset.filter;
      renderTasks();
    });
  });

  // Dark mode toggle — this is the fixed version
  darkModeToggle.addEventListener('click', function() {
    toggleTheme();
  });

  // Export
  exportBtn.addEventListener('click', exportTasks);

  // Delete modal
  cancelDeleteBtn.addEventListener('click', closeDeleteModal);
  confirmDeleteBtn.addEventListener('click', function() {
    if (pendingDeleteId) deleteTask(pendingDeleteId);
    closeDeleteModal();
  });
  modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) closeDeleteModal();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('show')) closeDeleteModal();
  });

  // Clear input errors on type
  titleInput.addEventListener('input', function() {
    titleInput.classList.remove('error');
    document.getElementById('titleError').textContent = '';
  });
  dueDateInput.addEventListener('change', function() {
    dueDateInput.classList.remove('error');
    document.getElementById('dateError').textContent = '';
  });
}

// ============================================================
// START
// ============================================================
document.addEventListener('DOMContentLoaded', init);
