 // Select Dom Elements
        const input = document.getElementById('todo-input');
        const addBtn = document.getElementById('add-btn');
        const list = document.getElementById('todo-list');
        const startTimeInput = document.getElementById('start-time');
        const endTimeInput = document.getElementById('end-time');
        const taskCountSpan = document.getElementById('task-count');
        const doneCountSpan = document.getElementById('done-count');
        const clearDoneBtn = document.getElementById('clear-done-btn');

        // Try to load saved todos from localStorage (if any)
        const saved = localStorage.getItem('todos');
        const todos = saved ? JSON.parse(saved) : [];

        function saveTodos() {
            localStorage.setItem('todos', JSON.stringify(todos));
        }

        // Helper: format time to AM/PM
        function formatTime(timeStr) {
            if (!timeStr) return '--:--';
            try {
                const [h, m] = timeStr.split(':');
                const hour = parseInt(h, 10);
                const min = m.padStart(2, '0');
                if (hour === 0) return `12:${min} AM`;
                if (hour < 12) return `${hour}:${min} AM`;
                if (hour === 12) return `12:${min} PM`;
                return `${hour - 12}:${min} PM`;
            } catch (_) {
                return timeStr;
            }
        }

        function formatRange(start, end) {
            if (!start && !end) return 'no time';
            const s = start ? formatTime(start) : '??';
            const e = end ? formatTime(end) : '??';
            return `${s} — ${e}`;
        }

        // Create a dom node for a todo object and append it to the list
        function createTodoNode(todo, index) {
            const li = document.createElement('li');

            // Checkbox to toggle completion
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = !!todo.completed;
            checkbox.addEventListener('change', () => {
                todo.completed = checkbox.checked;
                textSpan.classList.toggle('completed', todo.completed);
                saveTodos();
                updateStats();
            });

            // Text of the todo
            const textSpan = document.createElement('span');
            textSpan.className = 'todo-text' + (todo.completed ? ' completed' : '');
            textSpan.textContent = todo.text;

            // Double-click event listener to edit todo
            textSpan.addEventListener('dblclick', () => {
                const newText = prompt('Edit todo', todo.text);
                if (newText !== null && newText.trim() !== '') {
                    todo.text = newText.trim();
                    textSpan.textContent = todo.text;
                    saveTodos();
                } else if (newText !== null && newText.trim() === '') {
                    alert('Task cannot be empty.');
                }
            });

            // Time badge
            const timeBadge = document.createElement('span');
            timeBadge.className = 'time-badge';
            timeBadge.textContent = formatRange(todo.startTime, todo.endTime);

            // Delete Todo button
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.textContent = 'Delete';
            delBtn.addEventListener('click', () => {
                todos.splice(index, 1);
                render();
                saveTodos();
                updateStats();
            });

            li.appendChild(checkbox);
            li.appendChild(textSpan);
            li.appendChild(timeBadge);
            li.appendChild(delBtn);
            return li;
        }

        // Render the whole todo list from todos array
        function render() {
            if (todos.length === 0) {
                list.innerHTML = `<li class="empty-msg">✨ No tasks yet · add one above</li>`;
            } else {
                list.innerHTML = '';
                todos.forEach((todo, index) => {
                    const node = createTodoNode(todo, index);
                    list.appendChild(node);
                });
            }
            updateStats();
        }

        function updateStats() {
            const total = todos.length;
            const done = todos.filter(t => t.completed).length;
            taskCountSpan.textContent = total;
            doneCountSpan.textContent = done;
        }

        function addTodo() {
            const text = input.value.trim();
            if (!text) {
                alert('Please enter a task.');
                return;
            }

            const start = startTimeInput.value || null;
            const end = endTimeInput.value || null;

            todos.push({
                text: text,
                completed: false,
                startTime: start,
                endTime: end
            });

            input.value = '';
            render();
            saveTodos();
            input.focus();
        }

        function clearCompleted() {
            const hasCompleted = todos.some(t => t.completed);
            if (!hasCompleted) {
                alert('No completed tasks to clear.');
                return;
            }
            if (confirm('Delete all completed tasks?')) {
                todos = todos.filter(t => !t.completed);
                render();
                saveTodos();
            }
        }

        // Event listeners
        addBtn.addEventListener('click', addTodo);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTodo();
            }
        });
        clearDoneBtn.addEventListener('click', clearCompleted);

        // Set default time if empty
        if (!startTimeInput.value || !endTimeInput.value) {
            const now = new Date();
            const h = String(now.getHours()).padStart(2, '0');
            const m = String(now.getMinutes()).padStart(2, '0');
            const later = new Date(now.getTime() + 60 * 60 * 1000);
            const h2 = String(later.getHours()).padStart(2, '0');
            const m2 = String(later.getMinutes()).padStart(2, '0');
            if (!startTimeInput.value) startTimeInput.value = `${h}:${m}`;
            if (!endTimeInput.value) endTimeInput.value = `${h2}:${m2}`;
        }

        // Initial render
        render();