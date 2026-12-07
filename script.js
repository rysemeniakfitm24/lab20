const BASE_URL =
  "https://lab-20-4698c-default-rtdb.europe-west1.firebasedatabase.app";

const todoInput = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const todoList = document.getElementById("todo-list");
const statusBox = document.getElementById("status-box");

let todos = [];

function renderStatus({ isLoading = false, error = "" } = {}) {
  if (isLoading) {
    statusBox.textContent = "Завантаження даних з БД...";
    statusBox.className = "status loading";
    return;
  }

  if (error) {
    statusBox.textContent = `Помилка: ${error}`;
    statusBox.className = "status error";
    return;
  }

  statusBox.textContent = "";
  statusBox.className = "status hidden";
}

function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const li = document.createElement("li");
    if (todo.completed) {
      li.classList.add("completed");
    }

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;
    span.addEventListener("click", () => toggleTodo(todo.id));

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Видалити";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    li.appendChild(span);
    li.appendChild(delBtn);
    todoList.appendChild(li);
  });
}

async function getTodos() {
  renderStatus({ isLoading: true });
  try {
    const response = await fetch(`${BASE_URL}/todos.json`);
    if (!response.ok) {
      throw new Error("Не вдалося завантажити список справ");
    }

    const data = await response.json();

    if (data) {
      todos = Object.entries(data).map(([key, value]) => ({
        id: key,
        text: value.text,
        completed: value.completed,
      }));
    } else {
      todos = [];
    }

    renderTodos();
    renderStatus();
  } catch (err) {
    renderStatus({ error: err.message });
  }
}

async function addTodo(todoObject) {
  const response = await fetch(`${BASE_URL}/todos.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(todoObject),
  });

  if (!response.ok) {
    throw new Error("Не вдалося додати справу в БД");
  }

  const data = await response.json();
  return data.name;
}

// Створення нової справи та виклик addTodo
async function newTodo() {
  const text = todoInput.value.trim();
  if (!text) return;

  const newTodoData = {
    text: text,
    completed: false,
  };

  renderStatus({ isLoading: true });
  try {
    const generatedId = await addTodo(newTodoData);

    todos.push({
      id: generatedId,
      ...newTodoData,
    });

    todoInput.value = "";
    renderTodos();
    renderStatus();
  } catch (err) {
    renderStatus({ error: err.message });
  }
}

async function toggleTodo(id) {
  const todo = todos.find((item) => item.id === id);
  if (!todo) return;

  const updatedStatus = !todo.completed;
  renderStatus({ isLoading: true });

  try {
    const response = await fetch(`${BASE_URL}/todos/${id}.json`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed: updatedStatus }),
    });

    if (!response.ok) {
      throw new Error("Не вдалося оновити запис");
    }

    todo.completed = updatedStatus;
    renderTodos();
    renderStatus();
  } catch (err) {
    renderStatus({ error: err.message });
  }
}

async function deleteTodo(id) {
  renderStatus({ isLoading: true });
  try {
    const response = await fetch(`${BASE_URL}/todos/${id}.json`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Не вдалося видалити справу");
    }

    todos = todos.filter((item) => item.id !== id);
    renderTodos();
    renderStatus();
  } catch (err) {
    renderStatus({ error: err.message });
  }
}

addBtn.addEventListener("click", newTodo);
todoInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") newTodo();
});

getTodos();
