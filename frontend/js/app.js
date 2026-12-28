
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const addButton = document.getElementById("add-btn");
const modal = document.getElementById("transaction-modal");
const closeButton = document.getElementById("close-modal");
const form = document.getElementById("transaction-form");
const dateInput = document.getElementById("transaction-date");

const transactionList = document.getElementById("transaction-list");
const categoryFilter = document.getElementById("category-filter");
const monthFilter = document.getElementById("month-filter");

const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expenses");

const modalTitle = document.getElementById("modal-title");
const saveButton = document.getElementById("save-button");

const categoryChartCanvas = document.getElementById("category-chart");
const monthlyChartCanvas = document.getElementById("monthly-chart");
const comparisonChartCanvas =
    document.getElementById("comparison-chart");

const exportButton = document.getElementById("export-btn");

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

function getFilteredTransactions() {

    const selectedCategory = categoryFilter.value;
    const selectedMonth = monthFilter.value;

    return transactions.filter(transaction => {

        const parts = transaction.date.split(" ");

        const monthNames = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec"
        ];

        const monthNumber = monthNames.indexOf(parts[1]) + 1;

        const transactionMonth =
            `${parts[2]}-${String(monthNumber).padStart(2, "0")}`;

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        const matchesMonth =
            selectedMonth === "all" ||
            transactionMonth === selectedMonth;

        return matchesCategory && matchesMonth;

    });

}

function renderTransactions() {

    // Clear existing table rows

    transactionList.replaceChildren();

   const filteredTransactions = getFilteredTransactions();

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
    dateInput.value = new Date().toISOString().split("T")[0];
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

    const date = dateInput.value;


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

            transaction.date = new Date(date + "T00:00:00")
        .toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        }

    } else {

        // Create a new transaction

        const newTransaction = {

            id: nextId++,
            name: name,
            amount: amount,
            category: category,
            type: type,

            date: new Date(date + "T00:00:00")
            .toLocaleDateString("en-IN", {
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

    //Update month dropdown

    populateMonthFilter();

    // Refresh the application

    updateDashboard();

    renderTransactions();

    updateCategoryChart();

    updateMonthlyChart();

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

            const dateParts = transaction.date.split(" ");

const dateObject = new Date(
    `${dateParts[1]} ${dateParts[0]}, ${dateParts[2]}`
);

dateInput.value =
    dateObject.getFullYear() + "-" +
    String(dateObject.getMonth() + 1).padStart(2, "0") + "-" +
    String(dateObject.getDate()).padStart(2, "0");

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

    updateCategoryChart();

    updateMonthlyChart();
});


// ==========================================
// 9. CATEGORY AND MONTH FILTERS
// ==========================================

function populateMonthFilter() {

    // Get unique months from all transactions.

    const months = [...new Set(
        transactions.map(transaction => {
            const parts = transaction.date.split(" ");

            const monthNames = [
                "Jan", "Feb", "Mar", "Apr",
                "May", "Jun", "Jul", "Aug",
                "Sep", "Oct", "Nov", "Dec"
            ];

            const monthNumber = monthNames.indexOf(parts[1]) + 1;

            return `${parts[2]}-${String(monthNumber).padStart(2, "0")}`;
        })
    )];

    // Sort months from newest to oldest.

    months.sort().reverse();

    // Keep track of the currently selected month.

    const selectedMonth = monthFilter.value;

    // Clear old dropdown options.

    monthFilter.replaceChildren();

    // Add All Months option.

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Months";

    monthFilter.appendChild(allOption);

    // Add available months.

    months.forEach(month => {

        const option = document.createElement("option");

        option.value = month;

        const [year, monthNumber] = month.split("-");

        const date = new Date(
            Number(year),
            Number(monthNumber) - 1
        );

        option.textContent = date.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

        monthFilter.appendChild(option);

    });

    // Restore the selected month if it still exists.

    if (months.includes(selectedMonth)) {
        monthFilter.value = selectedMonth;
    } else {
        monthFilter.value = "all";
    }
}


// Update the table whenever a filter changes.

function updateFilteredView() {

    renderTransactions();

    updateCategoryChart();

    updateMonthlyChart();

    updateComparisonChart();

}

categoryFilter.addEventListener("change", updateFilteredView);
monthFilter.addEventListener("change", updateFilteredView);
// ==========================================
// 13. EXPENSE CATEGORY CHART
// ==========================================

let categoryChart;

function updateCategoryChart() {
    

    // Store total expenses for each category.
    const categoryTotals = {};

    getFilteredTransactions().forEach(transaction => {

        if (transaction.type === "expense") {

            const category = transaction.category;
            const amount = Number(transaction.amount);

            if (!categoryTotals[category]) {
                categoryTotals[category] = 0;
            }

            categoryTotals[category] += amount;
        }

    });
    // Extract category names and their totals.
    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    // Remove the previous chart before creating a new one.
    if (categoryChart) {
        categoryChart.destroy();
    }

    // Create the doughnut chart.
    categoryChart = new Chart(categoryChartCanvas, {
        type: "doughnut",

        data: {
            labels: labels,

            datasets: [{
                label: "Expenses",
                data: values,
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#ffffff"
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                formatCurrency(context.raw);
                        }
                    }
                }
            }
        }
    });

}

let monthlyChart;

function updateMonthlyChart() {
    const monthlyTotals = {};

    getFilteredTransactions().forEach(transaction => {
        if (transaction.type === "expense") {
            const parts = transaction.date.split(" ");
            const month = parts[1];
            const year = parts[2];
            const monthYear = `${month} ${year}`;

            monthlyTotals[monthYear] =
                (monthlyTotals[monthYear] || 0) +
                Number(transaction.amount);
        }
    });

    const labels = Object.keys(monthlyTotals);
    const values = Object.values(monthlyTotals);

    const ctx = monthlyChartCanvas.getContext("2d");

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Monthly Expenses",
                data: values,
                backgroundColor: "#6366f1",
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

let comparisonChart;

function updateComparisonChart() {

    let totalIncome = 0;
    let totalExpenses = 0;

    // Calculate income and expenses.

    transactions.forEach(transaction => {

        if (transaction.type === "income") {

            totalIncome += Number(transaction.amount);

        } else if (transaction.type === "expense") {

            totalExpenses += Number(transaction.amount);

        }

    });

    // Remove the previous chart.

    if (comparisonChart) {
        comparisonChart.destroy();
    }

    // Create the comparison chart.

    comparisonChart = new Chart(comparisonChartCanvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expenses"],

            datasets: [{

                label: "Amount",

                data: [totalIncome, totalExpenses],

                backgroundColor: [
                    "#22c55e",
                    "#ef4444"
                ],

                borderRadius: 6

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}

function exportTransactions() {

    // CSV column headings
    const headers = [
        "Name",
        "Amount",
        "Category",
        "Type",
        "Date"
    ];

    // Convert transactions into CSV rows
    const rows = getFilteredTransactions().map(transaction => {

        return [
            transaction.name,
            transaction.amount,
            transaction.category,
            transaction.type,
            transaction.date
        ];

    });

    // Combine headings and rows
    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    // Create downloadable file
    const blob = new Blob(
        [csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "expense-tracker-transactions.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

}
exportButton.addEventListener("click", exportTransactions);

// ==========================================
// 10. INITIALIZE APPLICATION
// ==========================================

saveTransactions();

populateMonthFilter();

updateDashboard();

renderTransactions();

updateCategoryChart();

updateMonthlyChart();

updateComparisonChart();

console.log("Expense Tracker initialized successfully!");


