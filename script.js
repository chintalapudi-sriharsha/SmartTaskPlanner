// ------------------ Global Variables ------------------
let tasks = [];
let themeMode = "light";

// ------------------ Load / Save ------------------
function loadTasks(){
    let data = localStorage.getItem("myTasks");
    tasks = data ? JSON.parse(data) : [];
}

function saveTasks(){
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

function loadTheme(){
    let mode = localStorage.getItem("themeMode");
    themeMode = mode ? mode : "light";
    applyTheme();
}

function saveTheme(){
    localStorage.setItem("themeMode", themeMode);
}

function applyTheme(){
    if(themeMode === "dark") document.body.classList.add("dark-mode");
    else document.body.classList.remove("dark-mode");

    let toggle = document.getElementById("themeToggle");
    if(toggle) toggle.checked = themeMode === "dark";
}

// ------------------ Add Task ------------------
function addTask(){
    let title = document.getElementById("taskTitle").value.trim();
    if(title === "") { alert("Enter task title"); return; }

    let task = {
        id: Date.now(),
        title: title,
        desc: document.getElementById("taskDesc").value.trim(),
        deadline: document.getElementById("taskDeadline").value,
        priority: document.getElementById("taskPriority").value,
        category: document.getElementById("taskCategory").value,
        completed: false
    };

    tasks.push(task);
    saveTasks();
    showTasks();
    updateProgress();
    updateAnalytics();

    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDesc").value = "";
    document.getElementById("taskDeadline").value = "";
}

// ------------------ Show Tasks ------------------
function showTasks(){
    let list = document.getElementById("taskContainer");
    list.innerHTML = "";

    let filterCat = document.getElementById("filterCategory")?.value || "All";
    let filterStatus = document.getElementById("filterStatus")?.value || "All";
    let searchTxt = document.getElementById("searchBox")?.value.toLowerCase() || "";

    // Filter tasks first
    let filteredTasks = tasks.filter((t) => {
        if(filterCat !== "All" && t.category !== filterCat) return false;
        if(filterStatus === "Completed" && !t.completed) return false;
        if(filterStatus === "Pending" && t.completed) return false;
        if(searchTxt && !t.title.toLowerCase().includes(searchTxt)) return false; // search by title only
        return true;
    });

    // Heading for pending/completed tasks
    let total = filteredTasks.length;
    let done = filteredTasks.filter(t => t.completed).length;
    let heading = document.createElement("h3");
    heading.innerText = `Pending Tasks: ${done} of ${total} completed`;
    list.appendChild(heading);

    // Loop through filtered tasks and number them
    filteredTasks.forEach((t, index) => {
        let li = document.createElement("li");
        li.className = "task-item";

        // Numbered title
        let left = document.createElement("div");
        left.className = "task-left";

        let titleSpan = document.createElement("span");
        titleSpan.className = "task-title";
        titleSpan.dataset.id = t.id;
        titleSpan.innerText = `Task ${index + 1}: ${t.title}`;
        if(t.completed) titleSpan.style.color = "#32cd32"; // green for completed
        if(t.completed) titleSpan.style.textDecoration = "line-through";

        let small = document.createElement("span");
        small.innerText = `${t.desc} | ${t.category} | ${t.deadline || "No date"}`;

        let pr = document.createElement("span");
        pr.className = t.priority === "High" ? "priority-high" : t.priority === "Medium" ? "priority-medium" : "priority-low";
        pr.innerText = t.priority;

        left.appendChild(titleSpan);
        left.appendChild(small);
        left.appendChild(pr);

        // Buttons
        let btnBox = document.createElement("div");
        btnBox.className = "task-buttons";

        let doneBtn = document.createElement("button");
        doneBtn.innerText = t.completed ? "Undo" : "Complete";
        doneBtn.onclick = () => { t.completed = !t.completed; saveTasks(); showTasks(); updateProgress(); updateAnalytics(); };

        let editBtn = document.createElement("button");
        editBtn.innerText = "Edit";
        editBtn.onclick = () => {
            let newTitle = prompt("Update Title", t.title);
            if(newTitle !== null) t.title = newTitle;
            let newDesc = prompt("Update Description", t.desc);
            if(newDesc !== null) t.desc = newDesc;
            saveTasks(); showTasks(); updateAnalytics();
        };

        let delBtn = document.createElement("button");
        delBtn.innerText = "Delete";
        delBtn.onclick = () => {
            if(confirm("Delete this task?")) { tasks = tasks.filter(x => x.id !== t.id); saveTasks(); showTasks(); updateProgress(); updateAnalytics(); }
        };

        btnBox.appendChild(doneBtn);
        btnBox.appendChild(editBtn);
        btnBox.appendChild(delBtn);

        li.appendChild(left);
        li.appendChild(btnBox);

        list.appendChild(li);
    });
}

// ------------------ Progress ------------------
function updateProgress(){
    let total = tasks.length;
    let done = tasks.filter(t => t.completed).length;

    let txt = document.getElementById("progressText");
    if(txt) txt.innerText = `${done} of ${total} tasks completed`;

    let fill = document.getElementById("progressFill");
    if(fill){
        let per = total === 0 ? 0 : (done/total)*100;
        fill.style.width = per + "%";
        fill.style.background = per === 100 ? "#32cd32" : "#4b6cb7"; // green if 100%
    }
}

// ------------------ Utilities ------------------
function setupUtilities(){
    document.getElementById("clearCompleted")?.addEventListener("click", () => {
        tasks.forEach(t => t.completed = true); // clear means mark completed
        saveTasks(); showTasks(); updateProgress(); updateAnalytics();
    });
    document.getElementById("resetAll")?.addEventListener("click", () => {
        if(confirm("Reset all tasks?")){ tasks=[]; saveTasks(); showTasks(); updateProgress(); updateAnalytics(); }
    });
}

// ------------------ Theme Toggle ------------------
function setupThemeToggle(){
    let toggle = document.getElementById("themeToggle");
    toggle?.addEventListener("change", () => {
        themeMode = toggle.checked ? "dark" : "light";
        applyTheme(); saveTheme();
    });
}

// ------------------ Filters & Search ------------------
function setupFilters(){
    document.getElementById("filterCategory")?.addEventListener("change", showTasks);
    document.getElementById("filterStatus")?.addEventListener("change", showTasks);
    document.getElementById("searchBox")?.addEventListener("input", showTasks);
}

// ------------------ Calendar ------------------
function setupCalendar(){
    let calendarBox = document.getElementById("calendarBox");
    if(!calendarBox) return;

    function showCalendar(){
        calendarBox.innerHTML = "";
        let pendingTasks = tasks.filter(t => !t.completed);
        if(pendingTasks.length === 0){
            calendarBox.innerHTML = "<p>No pending tasks.</p>";
            return;
        }

        let taskByDate = {};
        pendingTasks.forEach(t => {
            let date = t.deadline || "No Date";
            if(!taskByDate[date]) taskByDate[date] = [];
            taskByDate[date].push(t);
        });

        for(let date in taskByDate){
            let div = document.createElement("div");
            div.style.border = "1px solid #ccc";
            div.style.marginBottom = "10px";
            div.style.padding = "5px";
            div.style.borderRadius = "5px";

            let h3 = document.createElement("h3");
            h3.innerText = date;
            div.appendChild(h3);

            let ul = document.createElement("ul");
            taskByDate[date].forEach(t => {
                let li = document.createElement("li");
                li.innerText = `${t.title} (${t.category})`;
                ul.appendChild(li);
            });

            div.appendChild(ul);
            calendarBox.appendChild(div);
        }
    }

    showCalendar();

    let observer = new MutationObserver(showCalendar);
    let container = document.getElementById("taskContainer");
    observer.observe(container, { childList: true, subtree: true });
}

// ------------------ Analytics ------------------
function updateAnalytics(){
    let today = new Date().toISOString().slice(0,10);
    document.getElementById("todayCount").innerText = tasks.filter(t => t.completed && t.deadline === today).length;

    // Week %
    let startWeek = new Date();
    startWeek.setDate(startWeek.getDate()-7);
    let weekTasks = tasks.filter(t => new Date(t.deadline) >= startWeek && t.completed);
    let weekPercent = tasks.length === 0 ? 0 : Math.round((weekTasks.length / tasks.length)*100);
    document.getElementById("weekRate").innerText = weekPercent + "%";

    // Month count
    let startMonth = new Date();
    startMonth.setDate(1);
    let monthTasks = tasks.filter(t => new Date(t.deadline) >= startMonth && t.completed);
    document.getElementById("monthCount").innerText = monthTasks.length;
}

// ------------------ DOM Loaded ------------------
document.addEventListener("DOMContentLoaded", () => {
    loadTheme();
    loadTasks();
    showTasks();
    updateProgress();
    updateAnalytics();
    setupUtilities();
    setupThemeToggle();
    setupFilters();
    setupCalendar();

    document.getElementById("addTaskBtn")?.addEventListener("click", addTask);
});
