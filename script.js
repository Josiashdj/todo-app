// Application To-Do List avec Local Storage

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.STORAGE_KEY = 'todoList';
        
        // Éléments DOM
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.clearCompleted = document.getElementById('clearCompleted');
        this.clearAll = document.getElementById('clearAll');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        // Statistiques
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.activeTasksEl = document.getElementById('activeTasks');
        
        this.init();
    }

    init() {
        // Charger les tâches du local storage
        this.loadTodos();
        
        // Événements
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTodos());
        this.clearAll.addEventListener('click', () => this.clearAllTodos());
        
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Afficher les tâches
        this.render();
    }

    // Ajouter une nouvelle tâche
    addTodo() {
        const text = this.todoInput.value.trim();
        
        if (!text) {
            alert('Veuillez entrer une tâche!');
            return;
        }

        if (text.length > 100) {
            alert('La tâche est trop longue (max 100 caractères)!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toLocaleDateString('fr-FR')
        };

        this.todos.push(todo);
        this.saveTodos();
        this.todoInput.value = '';
        this.todoInput.focus();
        this.render();
    }

    // Marquer une tâche comme complétée
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    // Supprimer une tâche
    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.render();
    }

    // Effacer toutes les tâches complétées
    clearCompletedTodos() {
        const completedCount = this.todos.filter(t => t.completed).length;
        
        if (completedCount === 0) {
            alert('Aucune tâche complétée à effacer!');
            return;
        }

        if (confirm(`Supprimer ${completedCount} tâche(s) complétée(s)?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.render();
        }
    }

    // Supprimer toutes les tâches
    clearAllTodos() {
        if (this.todos.length === 0) {
            alert('Aucune tâche à supprimer!');
            return;
        }

        if (confirm('Êtes-vous sûr? Cela supprimera TOUTES les tâches.')) {
            this.todos = [];
            this.saveTodos();
            this.todoInput.value = '';
            this.render();
        }
    }

    // Changer le filtre
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Mettre à jour le bouton actif
        this.filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        this.render();
    }

    // Obtenir les tâches filtrées
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            case 'all':
            default:
                return this.todos;
        }
    }

    // Mettre à jour les statistiques
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const active = total - completed;

        this.totalTasksEl.textContent = `Total: ${total}`;
        this.completedTasksEl.textContent = `Faites: ${completed}`;
        this.activeTasksEl.textContent = `En cours: ${active}`;
    }

    // Afficher les tâches
    render() {
        const filteredTodos = this.getFilteredTodos();
        
        // Effacer la liste
        this.todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '<p class="empty-state">Aucune tâche à afficher!</p>';
        } else {
            filteredTodos.forEach(todo => {
                const todoItem = document.createElement('div');
                todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                
                todoItem.innerHTML = `
                    <input 
                        type="checkbox" 
                        class="checkbox" 
                        ${todo.completed ? 'checked' : ''}
                        onchange="app.toggleTodo(${todo.id})"
                    >
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <span class="todo-date">${todo.createdAt}</span>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">
                        Supprimer
                    </button>
                `;
                
                this.todoList.appendChild(todoItem);
            });
        }

        // Mettre à jour les stats
        this.updateStats();
        
        // Mettre à jour l'état des boutons
        this.clearCompleted.disabled = this.todos.filter(t => t.completed).length === 0;
        this.clearAll.disabled = this.todos.length === 0;
    }

    // Sauvegarder les tâches dans le local storage
    saveTodos() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.todos));
    }

    // Charger les tâches depuis le local storage
    loadTodos() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.todos = JSON.parse(stored);
            } catch (e) {
                console.error('Erreur lors du chargement:', e);
                this.todos = [];
            }
        }
    }

    // Échapper le HTML pour éviter les injections
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialiser l'application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});