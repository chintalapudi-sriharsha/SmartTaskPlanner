
// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const taskDeadline = document.getElementById("taskDeadline");
const taskPriority = document.getElementById("taskPriority");
const taskCategory = document.getElementById("taskCategory");
const taskContainer = document.getElementById("taskContainer");

const searchBox = document.getElementById("searchBox");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");

// Store all tasks
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

// Save tasks in browser
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display current date
function showDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toDateString();

    // Set minimum deadline to today
    taskDeadline.min = today.toISOString().split("T")[0];
}

// Add a new task
function addTask(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (title === "") {
        alert("Please enter a task title.");
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        description: taskDesc.value,
        deadline: taskDeadline.value,
        priority: taskPriority.value,
        category: taskCategory.value,
        completed: false,
        createdDate: new Date().toISOString()
    };

    tasks.push(task);

    saveTasks();
    showTasks();
    updateProgress();
    updateAnalytics();
    showCalendar();

    taskForm.reset();
}

// Display tasks
function showTasks() {
    taskContainer.innerHTML = "";

    let searchText = searchBox.value.toLowerCase();
    let category = filterCategory.value;
    let status = filterStatus.value;

    let foundTasks = 0;

    for (let i = 0; i < tasks.length; i++) {
        let task = tasks[i];

        if (!task.title.toLowerCase().includes(searchText)) {
            continue;
        }

        if (category !== "All" && task.category !== category) {
            continue;
        }

        if (status === "Pending" && task.completed) {
            continue;
        }

        if (status === "Completed" && !task.completed) {
            continue;
        }

        foundTasks++;

        let card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed-task");
        }

        let title = document.createElement("h3");
        title.textContent = task.title;

        let description = document.createElement("p");
        description.textContent = task.description || "No description";

        let details = document.createElement("div");
        details.className = "task-details";

        let deadline = document.createElement("span");
        deadline.textContent = "Deadline: " + task.deadline;

        let categoryText = document.createElement("span");
        categoryText.textContent = "Category: " + task.category;

        let priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = "Priority: " + task.priority;

        details.appendChild(deadline);
        details.appendChild(categoryText);
        details.appendChild(priority);

        let buttons = document.createElement("div");
        buttons.className = "task-buttons";

        let completeButton = document.createElement("button");
        completeButton.className = "complete-btn";

        if (task.completed) {
            completeButton.textContent = "Undo";
        } else {
            completeButton.textContent = "Complete";
        }

        completeButton.onclick = function () {
            toggleTask(task.id);
        };

        let editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.onclick = function () {
            editTask(task.id);
        };

        let deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function () {
            deleteTask(task.id);
        };

        buttons.appendChild(completeButton);
        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(details);
        card.appendChild(buttons);

        taskContainer.appendChild(card);
    }

    if (foundTasks === 0) {
        taskContainer.innerHTML =
            '<p class="empty-message">No tasks found.</p>';
    }
}

// Complete or undo a task
function toggleTask(id) {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            tasks[i].completed = !tasks[i].completed;
            break;
        }
    }
    updateCompletionDate();
    saveTasks();
    showTasks();
    updateProgress();
    updateAnalytics();
    showCalendar();
}

// Edit a task
function editTask(id) {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {

            let newTitle = prompt("Enter task title:", tasks[i].title);

            if (newTitle === null) {
                return;
            }

            if (newTitle.trim() === "") {
                alert("Task title cannot be empty.");
                return;
            }

            let newDescription = prompt(
                "Enter description:",
                tasks[i].description
            );

            if (newDescription === null) {
                return;
            }

            tasks[i].title = newTitle.trim();
            tasks[i].description = newDescription;

            saveTasks();
            showTasks();

            return;
        }
    }
}

// Delete a task
function deleteTask(id) {
    let answer = confirm("Are you sure you want to delete this task?");

    if (answer === true) {
        let newTasks = [];

        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id !== id) {
                newTasks.push(tasks[i]);
            }
        }

        tasks = newTasks;

        saveTasks();
        showTasks();
        updateProgress();
        updateAnalytics();
        showCalendar();
    }
}

// Update progress bar
function updateProgress() {
    let completed = 0;

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed) {
            completed++;
        }
    }

    let percentage = 0;

    if (tasks.length > 0) {
        percentage = Math.round((completed / tasks.length) * 100);
    }

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "%";
}

// Update dashboard numbers
function updateAnalytics() {
    let completedThisMonth = 0;
    let completedThisWeek = 0;

    const today = new Date();
    const firstDayOfWeek = new Date(today);

    firstDayOfWeek.setDate(today.getDate() - today.getDay());

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed && tasks[i].completedDate) {
            let completedDate = new Date(tasks[i].completedDate);

            if (
                completedDate.getMonth() === today.getMonth() &&
                completedDate.getFullYear() === today.getFullYear()
            ) {
                completedThisMonth++;
            }

            if (completedDate >= firstDayOfWeek) {
                completedThisWeek++;
            }
        }
    }

    let weeklyPercentage = 0;

    if (tasks.length > 0) {
        weeklyPercentage = Math.round(
            (completedThisWeek / tasks.length) * 100
        );
    }

    document.getElementById("todayCount").textContent = tasks.length;

    document.getElementById("weekRate").textContent =
        weeklyPercentage + "%";

    document.getElementById("monthCount").textContent =
        completedThisMonth;
}

// Show upcoming deadlines
function showCalendar() {
    const calendarBox = document.getElementById("calendarBox");

    calendarBox.innerHTML = "";

    let upcomingTasks = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed || !tasks[i].deadline) {
            continue;
        }

        let deadline = new Date(tasks[i].deadline + "T00:00:00");

        if (deadline >= today) {
            upcomingTasks.push(tasks[i]);
        }
    }

    upcomingTasks.sort(function (a, b) {
        return a.deadline.localeCompare(b.deadline);
    });

    for (let i = 0; i < upcomingTasks.length; i++) {
        let item = document.createElement("div");
        item.className = "calendar-item";

        let title = document.createElement("strong");
        title.textContent = upcomingTasks[i].title;

        let date = document.createElement("span");
        date.textContent = upcomingTasks[i].deadline;

        item.appendChild(title);
        item.appendChild(date);

        calendarBox.appendChild(item);
    }

    if (upcomingTasks.length === 0) {
        calendarBox.innerHTML =
            '<p class="empty-message">No upcoming tasks.</p>';
    }
}

// Clear completed tasks
function clearCompletedTasks() {
    let answer = confirm("Remove all completed tasks?");

    if (answer === true) {
        let pendingTasks = [];

        for (let i = 0; i < tasks.length; i++) {
            if (!tasks[i].completed) {
                pendingTasks.push(tasks[i]);
            }
        }

        tasks = pendingTasks;

        saveTasks();
        showTasks();
        updateProgress();
        updateAnalytics();
        showCalendar();
    }
}

// Reset all tasks
function resetAllTasks() {
    let answer = confirm("Delete all tasks permanently?");

    if (answer === true) {
        tasks = [];

        saveTasks();
        showTasks();
        updateProgress();
        updateAnalytics();
        showCalendar();
    }
}

// Add completion date when task is completed
function updateCompletionDate() {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed && !tasks[i].completedDate) {
            tasks[i].completedDate = new Date().toISOString();
        }

        if (!tasks[i].completed) {
            tasks[i].completedDate = null;
        }
    }

    saveTasks();
}

// Button and input events
taskForm.addEventListener("submit", addTask);

searchBox.addEventListener("input", showTasks);

filterCategory.addEventListener("change", showTasks);

filterStatus.addEventListener("change", showTasks);

document.getElementById("clearCompleted").addEventListener(
    "click",
    clearCompletedTasks
);

document.getElementById("resetAll").addEventListener(
    "click",
    resetAllTasks
);

// Start the application
function startPlanner() {
    showDate();
    updateCompletionDate();
    showTasks();
    updateProgress();
    updateAnalytics();
    showCalendar();
}

startPlanner();
