// script.js – das Verhalten der Seite

// Zustand (state): Wie oft wurde schon geklickt?
let klicks = 0;

// Elemente aus index.html holen
const knopf = document.getElementById("knopf");
const ausgabe = document.getElementById("ausgabe");

// Wenn der Knopf geklickt wird: Zustand ändern und neu anzeigen
knopf.addEventListener("click", function () {
  klicks = klicks + 1;
  ausgabe.textContent = "Sie haben " + klicks + " Mal geklickt.";
});


// ---------------------------------------------------------------
// Calendar module
// ---------------------------------------------------------------

const monthNames = ["Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"];
const weekdayNames = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

// Leap year in the Gregorian calendar:
// divisible by 4, but not by 100 – unless divisible by 400
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Number of days in a month (month: 0 = January ... 11 = December)
function daysInMonth(year, month) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month === 1 && isLeapYear(year)) {
    return 29;
  }
  return days[month];
}

// Weekday of the 1st of the month, Monday = 0 ... Sunday = 6
function firstWeekday(year, month) {
  const date = new Date(year, month, 1);
  return (date.getDay() + 6) % 7;
}

// Date as text "YYYY-MM-DD" (also used as key for the to-dos)
function dateToText(year, month, day) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return year + "-" + mm + "-" + dd;
}

// State
const today = new Date();
let shownYear = today.getFullYear();
let shownMonth = today.getMonth();
let selectedDate = null; // e.g. "2026-12-14"
let todos = {};          // { "2026-12-14": [ { text: "...", done: false } ] }

try {
  todos = JSON.parse(localStorage.getItem("calendarTodos")) || {};
} catch (error) {
  todos = {};
}

// Get elements
const monthNameElement = document.getElementById("monthName");
const yearInput = document.getElementById("yearInput");
const weekdaysElement = document.getElementById("weekdays");
const daysElement = document.getElementById("days");
const todoSection = document.getElementById("todoSection");
const todoTitle = document.getElementById("todoTitle");
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

function saveTodos() {
  localStorage.setItem("calendarTodos", JSON.stringify(todos));
}

// Rebuild the month grid. direction: "next", "previous" or empty (no animation)
function showMonth(direction) {
  monthNameElement.textContent = monthNames[shownMonth];
  yearInput.value = shownYear;
  daysElement.innerHTML = "";

  // Empty cells before the 1st of the month
  for (let i = 0; i < firstWeekday(shownYear, shownMonth); i++) {
    daysElement.appendChild(document.createElement("div"));
  }

  const dayCount = daysInMonth(shownYear, shownMonth);
  for (let day = 1; day <= dayCount; day++) {
    const dateText = dateToText(shownYear, shownMonth, day);
    const cell = document.createElement("div");
    cell.className = "day";
    cell.textContent = day;
    if (dateText === dateToText(today.getFullYear(), today.getMonth(), today.getDate())) {
      cell.classList.add("today");
    }
    if (dateText === selectedDate) {
      cell.classList.add("selected");
    }
    if (todos[dateText] && todos[dateText].length > 0) {
      cell.classList.add("has-todos");
    }
    cell.addEventListener("click", function () {
      selectedDate = dateText;
      showMonth();
      showTodos();
    });
    daysElement.appendChild(cell);
  }

  // Restart the animation
  daysElement.classList.remove("from-right", "from-left");
  if (direction) {
    void daysElement.offsetWidth; // forces the animation to restart
    daysElement.classList.add(direction === "next" ? "from-right" : "from-left");
  }
}

// Show the to-dos of the selected day
function showTodos() {
  if (!selectedDate) {
    todoSection.hidden = true;
    return;
  }
  todoSection.hidden = false;
  todoTitle.textContent = "Pendenzen am " + selectedDate;
  todoList.innerHTML = "";

  const list = todos[selectedDate] || [];
  list.forEach(function (entry, index) {
    const item = document.createElement("li");
    if (entry.done) {
      item.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = entry.done;
    checkbox.addEventListener("change", function () {
      entry.done = checkbox.checked;
      saveTodos();
      showTodos();
    });

    const text = document.createElement("span");
    text.textContent = entry.text; // textContent: safe against injected HTML

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Löschen";
    deleteButton.addEventListener("click", function () {
      list.splice(index, 1);
      if (list.length === 0) {
        delete todos[selectedDate];
      }
      saveTodos();
      showTodos();
      showMonth();
    });

    item.append(checkbox, text, deleteButton);
    todoList.appendChild(item);
  });
}

// Go one month forward or back (including year change)
function changeMonth(step) {
  shownMonth = shownMonth + step;
  if (shownMonth > 11) {
    shownMonth = 0;
    shownYear = shownYear + 1;
  } else if (shownMonth < 0) {
    shownMonth = 11;
    shownYear = shownYear - 1;
  }
  showMonth(step > 0 ? "next" : "previous");
}

document.getElementById("nextMonth").addEventListener("click", function () {
  changeMonth(1);
});
document.getElementById("previousMonth").addEventListener("click", function () {
  changeMonth(-1);
});

// Set the year directly
yearInput.addEventListener("change", function () {
  const newYear = parseInt(yearInput.value, 10);
  if (newYear >= 1000 && newYear <= 9999) {
    shownYear = newYear;
  }
  showMonth();
});

// Save a new to-do
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (text === "" || !selectedDate) {
    return;
  }
  if (!todos[selectedDate]) {
    todos[selectedDate] = [];
  }
  todos[selectedDate].push({ text: text, done: false });
  saveTodos();
  todoInput.value = "";
  showTodos();
  showMonth();
});

// Built-in test case: checks any date
document.getElementById("testButton").addEventListener("click", function () {
  const value = document.getElementById("testDate").value; // "YYYY-MM-DD"
  const output = document.getElementById("testOutput");
  if (value === "") {
    output.textContent = "Bitte ein Datum wählen.";
    return;
  }
  const parts = value.split("-");
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const expected = new Date(year, month + 1, 0).getDate(); // cross-check with the Date object
  const calculated = daysInMonth(year, month);
  const valid = day >= 1 && day <= calculated;
  const matches = expected === calculated;

  output.textContent = value + ": " + (isLeapYear(year) ? "Schaltjahr" : "kein Schaltjahr") +
    ", " + monthNames[month] + " hat " + calculated + " Tage, Datum " +
    (valid ? "gültig" : "UNGÜLTIG") + ". Test: " + (matches ? "OK" : "FEHLER");
});

showMonth();
weekdayNames.forEach(function (name) {
  const cell = document.createElement("div");
  cell.textContent = name;
  weekdaysElement.appendChild(cell);
});
