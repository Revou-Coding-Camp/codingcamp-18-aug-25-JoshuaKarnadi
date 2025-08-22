let listTodo = [];


const taskForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const dueDateInput = document.getElementById('due-date-input');
const errorMessage = document.getElementById('error-message');
const taskList = document.getElementById('task-list');
const deleteAllBtn = document.getElementById('delete-all');
const emptyState = document.getElementById('empty-state');
const filterAllBtn = document.getElementById('filter-all');
const filterActiveBtn = document.getElementById('filter-active');
const filterCompletedBtn = document.getElementById('filter-completed');

let currentFilter = 'all';


document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    renderTodoList();
    attachEventListeners();
});

function attachEventListeners() {
    taskForm.addEventListener('submit', validateForm);
    deleteAllBtn.addEventListener('click', deleteAll);
    

    filterAllBtn.addEventListener('click', () => changeFilter('all'));
    filterActiveBtn.addEventListener('click', () => changeFilter('active'));
    filterCompletedBtn.addEventListener('click', () => changeFilter('completed'));
}

function validateForm(e) {
    e.preventDefault();
    

    errorMessage.classList.add('hidden');
    
    const taskValue = taskInput.value.trim();
    const dueDateValue = dueDateInput.value;
    
    if (taskValue === '') {
        showError('Please enter a task.');
        return;
    }
    
    if (dueDateValue === '') {
        showError('Please select a due date.');
        return;
    }
    

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(dueDateValue);
    
    if (selectedDate < today) {
        showError('Due date cannot be in the past.');
        return;
    }
    

    addTodo(taskValue, dueDateValue);
    

    taskInput.value = '';
    dueDateInput.value = '';
}


function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function addTodo(task, dueDate) {
    const newTask = {
        id: Date.now(), 
        task: task,
        dueDate: dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    listTodo.push(newTask);
    saveToLocalStorage();
    renderTodoList();
}


function renderTodoList() {
    taskList.innerHTML = '';
    

    let filteredTasks = [];
    
    switch(currentFilter) {
        case 'active':
            filteredTasks = listTodo.filter(task => !task.completed);
            break;
        case 'completed':
            filteredTasks = listTodo.filter(task => task.completed);
            break;
        default:
            filteredTasks = listTodo;
    }
    

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }
    

    filteredTasks.forEach(task => {
        const listItem = document.createElement('li');
        listItem.className = `border-b py-3 flex justify-between items-center task-item fade-in ${task.completed ? 'completed' : ''}`;
        listItem.setAttribute('data-id', task.id);
        

        const dueDate = new Date(task.dueDate);
        const formattedDate = dueDate.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        listItem.innerHTML = `
            <div class="flex items-center">
                <input type="checkbox" ${task.completed ? 'checked' : ''} class="mr-3 h-5 w-5 complete-checkbox">
                <div>
                    <span class="block">${task.task}</span>
                    <span class="text-sm text-gray-500">Due: ${formattedDate}</span>
                </div>
            </div>
            <button class="text-red-500 hover:text-red-700 delete-btn">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        `;
        
        taskList.appendChild(listItem);
    });
    

    attachTaskEventListeners();
}


function attachTaskEventListeners() {

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const taskId = parseInt(this.closest('li').getAttribute('data-id'));
            deleteTask(taskId);
        });
    });
    

    document.querySelectorAll('.complete-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const taskId = parseInt(this.closest('li').getAttribute('data-id'));
            toggleComplete(taskId);
        });
    });
}


function deleteTask(id) {
    listTodo = listTodo.filter(task => task.id !== id);
    saveToLocalStorage();
    renderTodoList();
}


function toggleComplete(id) {
    const taskIndex = listTodo.findIndex(task => task.id === id);
    if (taskIndex !== -1) {
        listTodo[taskIndex].completed = !listTodo[taskIndex].completed;
        saveToLocalStorage();
        renderTodoList();
    }
}


function deleteAll() {
    if (listTodo.length === 0) return;
    
    if (confirm('Are you sure you want to delete all tasks?')) {
        listTodo = [];
        saveToLocalStorage();
        renderTodoList();
    }
}


function changeFilter(filter) {
    currentFilter = filter;
    

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.classList.add('bg-gray-300', 'text-gray-700');
    });
    
    switch(filter) {
        case 'all':
            filterAllBtn.classList.add('active');
            filterAllBtn.classList.remove('bg-gray-300', 'text-gray-700');
            break;
        case 'active':
            filterActiveBtn.classList.add('active');
            filterActiveBtn.classList.remove('bg-gray-300', 'text-gray-700');
            break;
        case 'completed':
            filterCompletedBtn.classList.add('active');
            filterCompletedBtn.classList.remove('bg-gray-300', 'text-gray-700');
            break;
    }
    
    renderTodoList();
}


function saveToLocalStorage() {
    localStorage.setItem('todoList', JSON.stringify(listTodo));
}


function loadFromLocalStorage() {
    const storedTodos = localStorage.getItem('todoList');
    if (storedTodos) {
        listTodo = JSON.parse(storedTodos);
    }
}