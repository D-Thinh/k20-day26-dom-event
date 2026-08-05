const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const tabHeader = $(".tabs-header");

// Tab active
tabHeader.addEventListener("click", function (e) {
    const tabHeaderItem = e.target.closest(".tab-btn");
    if (!tabHeaderItem) return;

    const tabHeaderItems = $$(".tab-btn");
    tabHeaderItems.forEach((item) => {
        item.classList.remove("active");
    });

    const tabPanel = $$(".tab-panel");
    tabPanel.forEach((item) => item.classList.remove("active"));
    tabPanel.forEach((item) => {
        if (item.dataset.panel === tabHeaderItem.dataset.tab) {
            item.classList.add("active");
        }
    });

    tabHeaderItem.classList.add("active");
});

// Todo List
const todoList = $("#todo-list");
const addTodo = $("#add-btn");
const todoCount = $("#todo-count");
const inputError = $("#input-error");
const dataInput = $("#todo-input");

let clickTimer = null; // handel click vs dbclick

dataInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        addTodo.click();
    }
});

addTodo.onclick = function () {
    const data = $("#todo-input");
    if (data.value.trim() === "") {
        inputError.innerHTML = "Vui lòng nhập nội dung todo!";
    } else {
        inputError.innerHTML = "";
        todoList.appendChild(createTodoItem(data.value));
        data.value = "";
    }
    updateTodoCount();
};

function createTodoItem(text) {
    const todoItem = document.createElement("li");
    todoItem.className = "todo--item";
    // todoItem.dataset.isDelete = false;
    const todoContent = document.createElement("div");
    todoContent.className = "todo-content";

    const todoText = document.createElement("input");
    todoText.value = text;
    todoText.className = "todo-text";

    todoText.readOnly = true;
    todoContent.appendChild(todoText);
    const todoButton = document.createElement("button");
    todoButton.className = "delete-btn";
    todoButton.textContent = "Xóa";

    todoItem.append(todoContent, todoButton);
    updateTodoCount();
    return todoItem;
}

function updateTodoCount() {
    const todoCount_Done = $$(".completed");
    todoCount.textContent = `${todoCount_Done.length}\/${todoList.childElementCount} mục đã hoàn thành`;
}

todoList.addEventListener("click", function (e) {
    if (e.target.closest(".delete-btn")) {
        if (confirm("Xóa todo!")) {
            todoList.removeChild(e.target.closest(".todo--item"));
            updateTodoCount();
        }
    }
    const item = e.target.closest(".todo--item");

    if (item) {
        const input = e.target.closest(".todo-text");
        if (input && !input.readOnly) {
            return;
        }
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
            item.classList.toggle("completed");
            updateTodoCount();
        }, 250);
    }
});

todoList.addEventListener("dblclick", function (e) {
    console.log(e.target);
    if (e.target.closest(".todo-text")) {
        clearTimeout(clickTimer);
        const todoText = e.target.closest(".todo-text");
        todoText.dataset.oldValue = todoText.value;
        todoText.readOnly = false;
        todoText.focus();
        const len = todoText.value.length;
        todoText.setSelectionRange(len, len);
    }
});

todoList.addEventListener(
    "blur",
    function (e) {
        const todoText = e.target.closest(".todo-text");
        if (!todoText) return;

        todoText.readOnly = true;
    },
    true,
);

todoList.addEventListener("keydown", function (e) {
    console.log(e.target);
    const todoText = e.target.closest(".todo-text");
    const curentValue = todoText.value;
    if (!todoText) {
        return;
    }
    console.log(e.key);

    if (e.key == "Enter") {
        e.preventDefault();
        if (todoText.value.trim() === "") {
            console.log("1233");
            const todoContent = e.target.closest(".todo-content");
            const errorItem = document.createElement("p");
            errorItem.classList = "update-message";
            errorItem.innerHTML = "Vui lòng nhập nội dung todo!";
            todoContent.appendChild(errorItem);
            todoText.focus();
        } else {
            todoText.readOnly = true;
            todoText.blur();
        }
    }
    if (e.key == "Escape") {
        e.preventDefault();
        todoText.value = todoText.dataset.oldValue;
        todoText.readOnly = true;
        todoText.blur();
    }
});

todoList.addEventListener("input", function (e) {
    const input = e.target.closest(".todo-text");
    if (input.value.trim() !== "") {
        const input = e.target.closest(".update-message");
        input.innerHTML = "";
    }
});
