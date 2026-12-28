
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const addButton = document.getElementById("add-btn");
const modal = document.getElementById("transaction-modal");
const closeButton = document.getElementById("close-modal");
const form = document.getElementById("transaction-form");

const transactionList = document.getElementById("transaction-list");
const categoryFilter = document.getElementById("category-filter");

const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expenses");

const modalTitle = document.getElementById("modal-title");
const saveButton = document.getElementById("save-button");


// ==========================================

// ==========================================
// 2. APPLICATION DATA
// ==========================================

// Unique name used to identify our saved data.

const STORAGE_KEY = "expenseTrackerTransactions";


// Default transactions for the first visit.

const defaultTransactions = [

    {
        id: 1,
        name: "Groceries",
        amount: 1500,
        category: "Food",
        type: "expense",
        date: "28 Dec 2026"
    },

    {
        id: 2,
        name: "Salary",
        amount: 60000,
        category: "Salary",
        type: "income",
        date: "27 Dec 2026"
    },

    {
        id: 3,
        name: "Electricity Bill",
        amount: 2000,
        category: "Utilities",
        type: "expense",
        date: "25 Dec 2026"
    },

    {
        id: 4,
        name: "Movie",
        amount: 500,
        category: "Entertainment",
        type: "expense",
        date: "23 Dec 2026"
    },

    {
        id: 5,
        name: "Rent",
        amount: 10750,
        category: "Other",
        type: "expense",
        date: "20 Dec 2026"
    }

];


// ==========================================
// LOAD SAVED TRANSACTIONS
// ==========================================

function loadTransactions() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    // First visit: use default transactions.

    if (savedData === null) {

        return defaultTransactions;

    }

    try {

        const parsedData = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {

            return parsedData;

        }

        return defaultTransactions;

    }

    catch (error) {

        console.error("Unable to load saved transactions:", error);

        return defaultTransactions;

    }

}


// Our application loads saved data when it starts.

let transactions = loadTransactions();


// ==========================================
// SAVE TRANSACTIONS
// ==========================================

function saveTransactions() {

    localStorage.setItem(

        "expenseTrackerTransactions",
        STORAGE_KEY,

        JSON.stringify(transactions)

    );

}


// Generate the next available ID.

let nextId = transactions.reduce(function(maxId, transaction) {

    return Math.max(maxId, Number(transaction.id) || 0);

}, 0) + 1;


// null means we are adding a new transaction.
// A number means we are editing that transaction.
let editingId = null;


// ==========================================
// 3. FORMAT CURRENCY
// ==========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2

    }).format(amount);

}


// ==========================================
// 4. UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            totalIncome += transaction.amount;

        } else {

            totalExpenses += transaction.amount;

        }

    });

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = formatCurrency(balance);

    incomeElement.textContent = formatCurrency(totalIncome);

    expenseElement.textContent = formatCurrency(totalExpenses);

}


// ==========================================
// 5. DISPLAY TRANSACTIONS
// ==========================================

function renderTransactions() {

    // Clear existing table rows

    transactionList.replaceChildren();

    // Get selected category

    const selectedCategory = categoryFilter.value;

    // Filter transactions

    const filteredTransactions = transactions.filter(function(transaction) {

        return selectedCategory === "all" ||
               transaction.category === selectedCategory;

    });

    // Show message if no transactions exist

    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No transactions found.";
        row.appendChild(cell);

        transactionList.appendChild(row);

        return;

    }

    // Create a table row for every transaction

    filteredTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const categoryCell = document.createElement("td");
        const dateCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const actionCell = document.createElement("td");

        nameCell.textContent = transaction.name;
        categoryCell.textContent = transaction.category;
        dateCell.textContent = transaction.date;

        const sign = transaction.type === "income" ? "+" : "-";

        amountCell.textContent =
            sign + formatCurrency(transaction.amount);

        amountCell.classList.add(
            transaction.type === "income" ? "income" : "expense"
        );

        // Edit button

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "action-button edit-button";
        editButton.dataset.id = transaction.id;
        editButton.dataset.action = "edit";

        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "action-button delete-button";
        deleteButton.dataset.id = transaction.id;
        deleteButton.dataset.action = "delete";

        actionCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            categoryCell,
            dateCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);

    });

}


// ==========================================
// 6. OPEN AND CLOSE MODAL
// ==========================================

function openModal() {

    form.reset();

    editingId = null;

    modalTitle.textContent = "Add Transaction";
    saveButton.textContent = "Save Transaction";

    modal.style.display = "flex";

}


function closeModal() {

    modal.style.display = "none";

    form.reset();

    editingId = null;

}


addButton.addEventListener("click", openModal);

closeButton.addEventListener("click", closeModal);


modal.addEventListener("click", function(event) {

    if (event.target === modal) {

        closeModal();

    }

});


// ==========================================
// 7. ADD OR EDIT TRANSACTION
// ==========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("transaction-name").value.trim();

    const amount = Number(
        document.getElementById("transaction-amount").value
    );

    const category = document.getElementById("transaction-category").value;

    const type = document.getElementById("transaction-type").value;


    if (!name || !Number.isFinite(amount) || amount <= 0) {

        alert("Please enter valid transaction details.");

        return;

    }


    if (editingId !== null) {

        // Find the existing transaction

        const transaction = transactions.find(function(item) {

            return item.id === editingId;

        });

        // Update its properties

        if (transaction) {

            transaction.name = name;
            transaction.amount = amount;
            transaction.category = category;
            transaction.type = type;

        }

    } else {

        // Create a new transaction

        const newTransaction = {

            id: nextId++,
            name: name,
            amount: amount,
            category: category,
            type: type,

            date: new Date().toLocaleDateString("en-IN", {

                day: "2-digit",
                month: "short",
                year: "numeric"

            })

        };

        // Add it to the array

        transactions.unshift(newTransaction);

    }

    //Save updated transaction Data

    saveTransactions();

    // Refresh the application

    updateDashboard();

    renderTransactions();

    closeModal();

});


// ==========================================
// 8. EDIT AND DELETE TRANSACTIONS
// ==========================================

// One event listener handles both buttons.

transactionList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;


    // DELETE TRANSACTION

    if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) return;

        transactions = transactions.filter(function(transaction) {

            return transaction.id !== id;

        });

    }


    // EDIT TRANSACTION

    if (action === "edit") {

        const transaction = transactions.find(function(item) {

            return item.id === id;

        });

        if (!transaction) return;

        editingId = id;

        document.getElementById("transaction-name").value =
            transaction.name;

        document.getElementById("transaction-amount").value =
            transaction.amount;

        document.getElementById("transaction-category").value =
            transaction.category;

        document.getElementById("transaction-type").value =
            transaction.type;

        modalTitle.textContent = "Edit Transaction";

        saveButton.textContent = "Update Transaction";

        modal.style.display = "flex";

        return;

    }

    //Save updated transaction data 
    saveTransactions();

    // Refresh after deletion

    updateDashboard();

    renderTransactions();

});


// ==========================================
// 9. CATEGORY FILTER
// ==========================================

categoryFilter.addEventListener("change", function() {

    renderTransactions();

});


// ==========================================
// 10. INITIALIZE APPLICATION
// ==========================================

saveTransactions();

updateDashboard();

renderTransactions();

console.log("Expense Tracker initialized successfully!");
