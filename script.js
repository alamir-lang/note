// ============================================
// Data Storage
// ============================================
let blogPosts = JSON.parse(localStorage.getItem('blogPosts')) || [
    {
        id: 1,
        title: 'مرحباً بك في مدونتي',
        content: 'هذه أول مقالة في مدونتي الشخصية. يمكنك تحرير أو حذف هذه المقالة!',
        tags: 'مدونة,ترحيب',
        date: new Date().toISOString()
    }
];

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let notes = JSON.parse(localStorage.getItem('notes')) || [];

// ============================================
// Theme Management
// ============================================
const themeToggle = document.getElementById('themeToggle');

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'light-mode';
document.documentElement.classList.add(savedTheme);
if (savedTheme === 'dark-mode') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    if (document.documentElement.classList.contains('dark-mode')) {
        document.documentElement.classList.remove('dark-mode');
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light-mode');
        themeToggle.textContent = '🌙';
    } else {
        document.documentElement.classList.add('dark-mode');
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark-mode');
        themeToggle.textContent = '☀️';
    }
});

// ============================================
// Tab Navigation
// ============================================
const navTabs = document.querySelectorAll('.nav-tab');
const tabContents = document.querySelectorAll('.tab-content');

navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all tabs and contents
        navTabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to clicked tab
        tab.classList.add('active');
        const tabName = tab.getAttribute('data-tab');
        document.getElementById(tabName).classList.add('active');
        
        // Render content for the active tab
        if (tabName === 'blog') renderBlogPosts();
        else if (tabName === 'tasks') renderTasks();
        else if (tabName === 'notes') renderNotes();
    });
});

// Set first tab as active
navTabs[0].classList.add('active');

// ============================================
// Blog Management
// ============================================
const postModal = document.getElementById('postModal');
const postForm = document.getElementById('postForm');
const newPostBtn = document.getElementById('newPostBtn');
const blogGrid = document.getElementById('blogGrid');
const closeButtons = document.querySelectorAll('.close');

let editingPostId = null;

newPostBtn.addEventListener('click', () => {
    editingPostId = null;
    postForm.reset();
    postForm.querySelector('button[type="submit"]').textContent = 'حفظ المقالة';
    postModal.style.display = 'block';
});

closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        btn.closest('.modal').style.display = 'none';
    });
});

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

postForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const tags = document.getElementById('postTags').value;
    
    if (editingPostId) {
        // Edit existing post
        const post = blogPosts.find(p => p.id === editingPostId);
        post.title = title;
        post.content = content;
        post.tags = tags;
    } else {
        // Create new post
        const newPost = {
            id: Date.now(),
            title,
            content,
            tags,
            date: new Date().toISOString()
        };
        blogPosts.unshift(newPost);
    }
    
    localStorage.setItem('blogPosts', JSON.stringify(blogPosts));
    postModal.style.display = 'none';
    renderBlogPosts();
});

function renderBlogPosts() {
    blogGrid.innerHTML = '';
    
    if (blogPosts.length === 0) {
        blogGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">لا توجد مقالات حتى الآن</p>';
        return;
    }
    
    blogPosts.forEach(post => {
        const postCard = document.createElement('div');
        postCard.className = 'blog-card';
        const excerpt = post.content.substring(0, 100);
        const tagsHtml = post.tags.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('');
        
        postCard.innerHTML = `
            <div class="blog-header">
                <div class="blog-date">${formatDate(post.date)}</div>
                <h3 class="blog-title">${post.title}</h3>
            </div>
            <div class="blog-body">
                <p class="blog-excerpt">${excerpt}...</p>
                <div class="blog-tags">
                    ${tagsHtml}
                </div>
                <div class="blog-actions">
                    <button class="btn-small btn-edit" onclick="editPost(${post.id})">تعديل</button>
                    <button class="btn-small btn-delete" onclick="deletePost(${post.id})">حذف</button>
                </div>
            </div>
        `;
        blogGrid.appendChild(postCard);
    });
}

function editPost(id) {
    const post = blogPosts.find(p => p.id === id);
    if (post) {
        document.getElementById('postTitle').value = post.title;
        document.getElementById('postContent').value = post.content;
        document.getElementById('postTags').value = post.tags;
        editingPostId = id;
        postForm.querySelector('button[type="submit"]').textContent = 'تحديث المقالة';
        postModal.style.display = 'block';
    }
}

function deletePost(id) {
    if (confirm('هل أنت متأكد من حذف هذه المقالة؟')) {
        blogPosts = blogPosts.filter(p => p.id !== id);
        localStorage.setItem('blogPosts', JSON.stringify(blogPosts));
        renderBlogPosts();
    }
}

// ============================================
// Tasks Management
// ============================================
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const tasksCount = document.getElementById('tasksCount');
const completedCount = document.getElementById('completedCount');

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) return;
    
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        date: new Date().toISOString()
    };
    
    tasks.push(newTask);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    taskInput.value = '';
    renderTasks();
}

function renderTasks() {
    tasksList.innerHTML = '';
    
    if (tasks.length === 0) {
        tasksList.innerHTML = '<p style="text-align: center;">لا توجد مهام حتى الآن</p>';
        updateTaskStats();
        return;
    }
    
    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item ' + (task.completed ? 'completed' : '');
        const taskDate = formatDate(task.date);
        
        taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                onchange="toggleTask(${task.id})">
            <div class="task-content">
                <p class="task-text">${task.text}</p>
                <div class="task-date">${taskDate}</div>
            </div>
            <div class="task-actions">
                <button class="btn-small btn-delete" onclick="deleteTask(${task.id})">حذف</button>
            </div>
        `;
        tasksList.appendChild(taskItem);
    });
    
    updateTaskStats();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

function updateTaskStats() {
    const remaining = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    tasksCount.textContent = remaining;
    completedCount.textContent = completed;
}

// ============================================
// Notes Management
// ============================================
const noteModal = document.getElementById('noteModal');
const noteForm = document.getElementById('noteForm');
const newNoteBtn = document.getElementById('newNoteBtn');
const notesGrid = document.getElementById('notesGrid');

let editingNoteId = null;

newNoteBtn.addEventListener('click', () => {
    editingNoteId = null;
    noteForm.reset();
    noteForm.querySelector('button[type="submit"]').textContent = 'حفظ الملاحظة';
    noteModal.style.display = 'block';
});

noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    const color = document.getElementById('noteColor').value;
    
    if (editingNoteId) {
        // Edit existing note
        const note = notes.find(n => n.id === editingNoteId);
        note.title = title;
        note.content = content;
        note.color = color;
    } else {
        // Create new note
        const newNote = {
            id: Date.now(),
            title,
            content,
            color,
            date: new Date().toISOString()
        };
        notes.push(newNote);
    }
    
    localStorage.setItem('notes', JSON.stringify(notes));
    noteModal.style.display = 'none';
    renderNotes();
});

function renderNotes() {
    notesGrid.innerHTML = '';
    
    if (notes.length === 0) {
        notesGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">لا توجد ملاحظات حتى الآن</p>';
        return;
    }
    
    notes.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = 'note-card ' + note.color;
        const noteDate = formatDate(note.date);
        
        noteCard.innerHTML = `
            <div class="note-title">
                ${note.title}
                <span style="font-size: 1rem; cursor: pointer;" onclick="deleteNote(${note.id})">✕</span>
            </div>
            <div class="note-date">${noteDate}</div>
            <p class="note-content">${note.content}</p>
            <div class="note-actions">
                <button class="btn-small btn-edit" onclick="editNote(${note.id})">تعديل</button>
            </div>
        `;
        notesGrid.appendChild(noteCard);
    });
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('noteContent').value = note.content;
        document.getElementById('noteColor').value = note.color;
        editingNoteId = id;
        noteForm.querySelector('button[type="submit"]').textContent = 'تحديث الملاحظة';
        noteModal.style.display = 'block';
    }
}

function deleteNote(id) {
    if (confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) {
        notes = notes.filter(n => n.id !== id);
        localStorage.setItem('notes', JSON.stringify(notes));
        renderNotes();
    }
}

// ============================================
// Utility Functions
// ============================================
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', options);
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    renderBlogPosts();
});
