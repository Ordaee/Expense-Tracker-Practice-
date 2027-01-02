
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
const searchInput = document.getElementById("search-input");

const previousPageButton = document.getElementById("previous-page");
const nextPageButton = document.getElementById("next-page");
const pageInfo = document.getElementById("page-info");

const sortFilter = document.getElementById("sort-filter");

const insightTotal = document.getElementById("insight-total");

// Monthly Budget Elements

const monthlyBudgetInput = document.getElementById("monthly-budget");
const budgetMonthInput = document.getElementById("budget-month");
const saveBudgetButton = document.getElementById("save-budget-btn");

const budgetTotal = document.getElementById("budget-total");
const budgetSpent = document.getElementById("budget-spent");
const budgetRemaining = document.getElementById("budget-remaining");

const budgetProgressBar = document.getElementById("budget-progress-bar");
const budgetMessage = document.getElementById("budget-message");

const insightAverage = document.getElementById("insight-average");
const insightLargest = document.getElementById("insight-largest");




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

function updateInsights() {

    // Get transactions after applying filters
    const filteredTransactions = getFilteredTransactions();

    console.log("Filtered transactions:", filteredTransactions);
console.log("All transactions:", transactions);

    // Get only expense transactions
    const expenses = filteredTransactions.filter(
        transaction => transaction.type === "expense"
    );

    // Calculate total transactions
    insightTotal.textContent = filteredTransactions.length;

    // Calculate total expense amount
    const totalExpense = expenses.reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
    );

    // Calculate average expense
    const averageExpense = expenses.length > 0
        ? totalExpense / expenses.length
        : 0;

    // Find largest expense
    const largestExpense = expenses.length > 0
        ? Math.max(...expenses.map(transaction => Number(transaction.amount)))
        : 0;

    // Display results
    insightAverage.textContent =
        "₹" + averageExpense.toFixed(2);

    insightLargest.textContent =
        "₹" + largestExpense.toFixed(2);

}

function updateBudget() {

    // Get the month selected by the user
    const monthKey = budgetMonthInput.value;

    // Get the budget saved for that month
    monthlyBudget = Number(monthlyBudgets[monthKey]) || 0;

    // Show the saved budget in the input
    monthlyBudgetInput.value = monthlyBudget;

    // Calculate spending for the selected month
    const monthlyExpenses = transactions.filter(transaction => {

        const parts = transaction.date.split(" ");

        const monthNames = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec"
        ];

        const transactionMonth = monthNames.indexOf(parts[1]) + 1;

        const transactionKey =
            `${parts[2]}-${String(transactionMonth).padStart(2, "0")}`;

        return (
            transaction.type === "expense" &&
            transactionKey === monthKey
        );

    });

    // Calculate total spending
    const totalSpent = monthlyExpenses.reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
    );

    // Calculate remaining budget
    const remaining = monthlyBudget - totalSpent;

    budgetTotal.textContent = "₹" + monthlyBudget.toFixed(2);
    budgetSpent.textContent = "₹" + totalSpent.toFixed(2);
    budgetRemaining.textContent = "₹" + remaining.toFixed(2);

    // Calculate progress
    let percentage = 0;

    if (monthlyBudget > 0) {
        percentage = (totalSpent / monthlyBudget) * 100;
    }

    budgetProgressBar.style.width =
        Math.min(percentage, 100) + "%";

    // Display budget status
    if (monthlyBudget <= 0) {

        budgetMessage.textContent = "Set a budget to start tracking.";

    } else if (totalSpent > monthlyBudget) {

        budgetMessage.textContent =
            "You have exceeded your monthly budget!";

    } else {

        budgetMessage.textContent =
            "You are within your monthly budget.";

    }
}

function updatePagination() {

    // Display current page and total pages
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    // Disable Previous button on first page
    previousPageButton.disabled = currentPage === 1;

    // Disable Next button on last page
    nextPageButton.disabled = currentPage === totalPages;
}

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
let currentPage = 1;
let monthlyBudgets = JSON.parse(
    localStorage.getItem("monthlyBudgets")
) || {};

function getCurrentMonthKey() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

let monthlyBudget = Number(
    monthlyBudgets[getCurrentMonthKey()]
) || 0;
const transactionsPerPage = 5;
let totalPages = 1;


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
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredTransactions=transactions.filter(transaction => {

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

        const matchesSearch =
    transaction.name.toLowerCase().includes(searchTerm);

return matchesCategory && matchesMonth && matchesSearch;

    });

    function convertToDate(dateString) {
    const parts = dateString.split(" ");

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    return new Date(
        Number(parts[2]),
        monthNames.indexOf(parts[1]),
        Number(parts[0])
    );
}

    // Sort the filtered transactions
switch (sortFilter.value) {

    case "newest":
    filteredTransactions.sort((a, b) =>
        convertToDate(b.date) - convertToDate(a.date)
    );
    break;

    case "oldest":
    filteredTransactions.sort((a, b) =>
        convertToDate(a.date) - convertToDate(b.date)
    );
    break;

    case "highest":
        filteredTransactions.sort((a, b) =>
            Number(b.amount) - Number(a.amount)
        );
        break;

    case "lowest":
        filteredTransactions.sort((a, b) =>
            Number(a.amount) - Number(b.amount)
        );
        break;

    case "name":
        filteredTransactions.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
        break;

}

return filteredTransactions;

}

function renderTransactions() {

    // Clear existing table rows

    transactionList.replaceChildren();

   const filteredTransactions = getFilteredTransactions();

   // Calculate total number of pages
totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / transactionsPerPage)
);

// Make sure current page is valid
if (currentPage > totalPages) {
    currentPage = totalPages;
}

if (currentPage < 1) {
    currentPage = 1;
}

// Calculate which transactions to display
const startIndex = (currentPage - 1) * transactionsPerPage;
const endIndex = startIndex + transactionsPerPage;

const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    endIndex
);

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

    paginatedTransactions.forEach(function(transaction) {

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

    updatePagination();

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

previousPageButton.addEventListener("click", function () {

    if (currentPage > 1) {
        currentPage--;
        renderTransactions();
    }

});


nextPageButton.addEventListener("click", function () {

    if (currentPage < totalPages) {
        currentPage++;
        renderTransactions();
    }

});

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

    updateComparisonChart();
    
    updateInsights();

    updateBudget();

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

    updateComparisonChart();

    updateInsights();

    updateBudget();

    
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

    // Always return to page 1 when filters change
    currentPage = 1;

    renderTransactions();

    updateCategoryChart();

    updateMonthlyChart();

    updateComparisonChart();

    updateInsights();

    updateBudget();

}

categoryFilter.addEventListener("change", updateFilteredView);
monthFilter.addEventListener("change", updateFilteredView);
searchInput.addEventListener("input", updateFilteredView);
sortFilter.addEventListener("change", updateFilteredView);
// ==========================================
// 13. EXPENSE CATEGORY CHART
// ==========================================

let categoryChart;

function updateCategoryChart() {

    // Store total expenses for each category
    const categoryTotals = {};

    // Get filtered transactions
    const filteredTransactions = getFilteredTransactions();

    // Calculate expenses category-wise
    filteredTransactions.forEach(transaction => {

        if (transaction.type === "expense") {

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                Number(transaction.amount);

        }

    });

    // Prepare chart data
    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    // Remove previous chart
    if (categoryChart) {
        categoryChart.destroy();
    }

    // Create doughnut chart
    categoryChart = new Chart(categoryChartCanvas, {

        type: "doughnut",

        data: {
            labels: labels,

            datasets: [{
                data: values,

                backgroundColor: [
                    "#6366f1",
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444",
                    "#06b6d4",
                    "#a855f7"
                ],

                borderWidth: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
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

saveBudgetButton.addEventListener("click", function () {

    monthlyBudget = Number(monthlyBudgetInput.value);

    budgetMonthInput.addEventListener("change", updateBudget);
    
    if (!monthlyBudgetInput.value || monthlyBudget <= 0) {
        alert("Please enter a valid budget.");
        return;
    }

const monthKey = budgetMonthInput.value;

monthlyBudgets[monthKey] = monthlyBudget;

localStorage.setItem(
    "monthlyBudgets",
    JSON.stringify(monthlyBudgets)
);

    updateBudget();

});

// ==========================================
// 10. INITIALIZE APPLICATION
// ==========================================

budgetMonthInput.value = getCurrentMonthKey();

saveTransactions();

populateMonthFilter();

updateDashboard();

renderTransactions();

updateCategoryChart();

const currentMonthKey = getCurrentMonthKey();

monthlyBudget = Number(monthlyBudgets[currentMonthKey]) || 0;

monthlyBudgetInput.value = monthlyBudget;

updateMonthlyChart();

updateComparisonChart();

updateInsights();

updateBudget();

console.log("Expense Tracker initialized successfully!");

console.log("APP.JS IS LOADING");


