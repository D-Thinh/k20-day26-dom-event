const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

// ==================== 1. TABS LOGIC ====================
const tabHeader = $(".tabs-header");
let activeTab = $(".tab-btn.active");
let activePanel = $(".tab-panel.active");

tabHeader.addEventListener("click", (e) => {
    const clickedTab = e.target.closest(".tab-btn");
    setActiveTab(clickedTab);
});

function setActiveTab(tab) {
    if (!tab || tab === activeTab) return;

    activeTab.classList.remove("active");
    activePanel.classList.remove("active");

    activeTab = tab;
    activeTab.classList.add("active");

    const panelId = activeTab.dataset.tab;
    activePanel = $(`.tab-panel[data-panel="${panelId}"]`);
    activePanel.classList.add("active");
}

tabHeader.addEventListener("click", function (e) {
    console.log(e.target);
    tabHeader.classList.add("isSelect");
    if (!tabHeader.contains(e.target)) {
        tabHeader.classList.remove("isSelect");
    }
});

document.addEventListener("pointerdown", (e) => {
    if (!tabHeader.contains(e.target)) {
        tabHeader.classList.remove("isSelect");
    }
});

tabHeader.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const tabs = $$(".tab-btn");

    const currentIndex = [...tabs].findIndex((tab) =>
        tab.classList.contains("active"),
    );
    const step = e.key === "ArrowLeft" ? -1 : 1;
    const nextIndex = (currentIndex + step + tabs.length) % tabs.length;

    tabs[currentIndex].classList.remove("active");
    tabs[nextIndex].classList.add("active");
    tabs[nextIndex].focus();
    setActiveTab(tabs[nextIndex]);
});

// ==================== TODO LIST LOGIC ====================
const todoList = $("#todo-list");
const addTodoBtn = $("#add-btn");
const todoCount = $("#todo-count");
const inputError = $("#input-error");
const dataInput = $("#todo-input");
const todoFilter = $("#todo-filters");

let clickTimer = null;
let idCounter = 1;
let todos = [];

// Render
function renderTodoList(listTodo) {
    todoList.innerHTML = "";

    if (listTodo.length === 0) {
        updateTodoCount();
        return;
    }

    const fragment = document.createDocumentFragment();

    listTodo.forEach((todo) => {
        const todoItem = document.createElement("li");
        todoItem.className = "todo--item";
        todoItem.dataset.id = todo.id;
        if (todo.isCompleted) {
            todoItem.classList.add("completed");
        }

        todoItem.innerHTML = `
            <div class="todo-content">
                <input type="text" class="todo-text" readonly>
                <p class="update-message"></p>
            </div>
            <button class="delete-btn">Xóa</button>
        `;

        const todoText = todoItem.querySelector(".todo-text");
        todoText.value = todo.text;
        fragment.appendChild(todoItem);
    });
    todoList.appendChild(fragment);
    updateTodoCount();
}

function updateTodoCount() {
    const doneCount = todos.filter((t) => t.isCompleted).length;
    const totalCount = todos.length;
    todoCount.textContent = `${doneCount}/${totalCount} mục đã hoàn thành`;
}

function findTodoIndexById(id) {
    return todos.findIndex((todo) => todo.id === Number(id));
}

function getTodoIdFromElement(element) {
    const todoItem = element.closest(".todo--item");
    return todoItem ? todoItem.dataset.id : null;
}

function addTodo() {
    const value = dataInput.value.trim();
    if (value === "") {
        inputError.textContent = "Vui lòng nhập nội dung todo!";
        return;
    }

    inputError.textContent = "";
    const newTodo = {
        id: idCounter++,
        text: value,
        isCompleted: false,
    };
    todos.push(newTodo);
    renderTodoList(todos);
    dataInput.value = "";
}

addTodoBtn.addEventListener("click", addTodo);

dataInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTodo();
});

todoList.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest(".delete-btn");
    if (deleteBtn) {
        if (confirm("Xóa todo!")) {
            const id = getTodoIdFromElement(deleteBtn);
            const index = findTodoIndexById(id);
            if (index !== -1) {
                todos.splice(index, 1);
                renderTodoList(todos);
            }
        }
        return;
    }

    const todoItem = e.target.closest(".todo--item");
    if (!todoItem) return;

    const todoText = todoItem.querySelector(".todo-text");
    if (todoText && !todoText.readOnly) return;

    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
        const id = getTodoIdFromElement(todoItem);
        const index = findTodoIndexById(id);
        if (index !== -1) {
            todos[index].isCompleted = !todos[index].isCompleted;
            todoItem.classList.toggle("completed");
            updateTodoCount();
        }
    }, 250);
});

function saveTodoText(todoText) {
    const todoContent = todoText.closest(".todo-content");
    const updateMessage = todoContent.querySelector(".update-message");
    const id = getTodoIdFromElement(todoText);
    const index = findTodoIndexById(id);

    if (todoText.value.trim() === "") {
        if (updateMessage)
            updateMessage.textContent = "Vui lòng nhập nội dung todo!";
        setTimeout(() => {
            todoText.focus();
            todoText.setSelectionRange(
                todoText.value.length,
                todoText.value.length,
            );
        }, 0);
        return false;
    }

    if (index !== -1) {
        todos[index].text = todoText.value;
    }

    todoText.readOnly = true;
    if (updateMessage) updateMessage.textContent = "";
    todoText.blur();
    return true;
}

function cancelTodoText(todoText) {
    const id = getTodoIdFromElement(todoText);
    const index = findTodoIndexById(id);

    if (index !== -1) {
        todoText.value = todos[index].text;
    }

    todoText.readOnly = true;
    const updateMessage = todoText
        .closest(".todo-content")
        .querySelector(".update-message");
    if (updateMessage) updateMessage.textContent = "";
    todoText.blur();
}

todoList.addEventListener("dblclick", (e) => {
    const todoText = e.target.closest(".todo-text");
    if (!todoText) return;

    clearTimeout(clickTimer);

    todoText.readOnly = false;
    todoText.focus();
    todoText.setSelectionRange(todoText.value.length, todoText.value.length);
});

todoList.addEventListener(
    "blur",
    (e) => {
        const todoText = e.target.closest(".todo-text");
        if (!todoText || todoText.readOnly) return;
        saveTodoText(todoText);
    },
    true,
);

todoList.addEventListener("keydown", (e) => {
    const todoText = e.target.closest(".todo-text");
    if (!todoText || todoText.readOnly) return;

    if (e.key === "Enter") {
        e.preventDefault();
        saveTodoText(todoText);
    } else if (e.key === "Escape") {
        e.preventDefault();
        cancelTodoText(todoText);
    }
});

todoList.addEventListener("input", (e) => {
    const todoText = e.target.closest(".todo-text");
    if (!todoText) return;

    if (todoText.value.trim() !== "") {
        const updateMessage = todoText
            .closest(".todo-content")
            .querySelector(".update-message");
        if (updateMessage) updateMessage.textContent = "";
    }
});
renderTodoList(todos);

todoFilter.addEventListener("click", (e) => {
    const btnAction = e.target.closest(".filter-btn");
    if (!btnAction) return;

    $$(".filter-btn").forEach((btn) => btn.classList.remove("active"));
    btnAction.classList.add("active");

    const filter = btnAction.dataset.filter;

    const filteredTodos =
        {
            active: todos.filter((todo) => !todo.isCompleted),
            completed: todos.filter((todo) => todo.isCompleted),
            all: todos,
        }[filter] ?? todos;

    renderTodoList(filteredTodos);
});

// ==================== 1. TABS LOGIC ====================
const slideData = [
    {
        sourceData: "assets/images/img1.jpg",
        altData: "Slide 1",
    },
    {
        sourceData: "assets/images/img2.jpg",
        altData: "Slide 2",
    },
    {
        sourceData: "assets/images/img3.jpg",
        altData: "Slide 3",
    },
    {
        sourceData: "assets/images/img4.jpg",
        altData: "Slide 4",
    },
    {
        sourceData: "assets/images/img5.jpg",
        altData: "Slide 5",
    },
];

const sliderTrack = $("#slider-track");
const dots = $("#carousel-dots");
const slideCounter = $("#slide-counter");
const preBtn = $("#prev-btn");
const nexBtn = $("#next-btn");

function loadSlides() {
    sliderTrack.innerHTML = "";

    slideData.forEach((slide) => {
        const slideElement = document.createElement("div");
        slideElement.className = "carousel-slide";

        slideElement.innerHTML = `
            <img src="${slide.sourceData}" alt="${slide.altData}">
        `;
        sliderTrack.appendChild(slideElement);
    });

    dots.innerHTML = "";
    slideData.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.className = `dot ${index === 0 ? "active" : ""}`;
        dot.dataset.index = index;

        dots.appendChild(dot);
    });

    slideCounter.textContent = `1 / ${slideData.length}`;
}

loadSlides();

preBtn.addEventListener("click", (e) => {
    console.log(e.target);
});
