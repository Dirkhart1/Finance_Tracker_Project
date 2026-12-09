
import { useEffect, useState } from "react";
import "./style/categories.css";

function Categories() {

    const defaultCategories = [
        "Housing",
        "Groceries",
        "Transportation",
        "Utilities",
        "Entertainment",
        "Healthcare",
        "Shopping",
        "Other"
    ];

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // ALL TIME is selected by default
    const [selectedMonth, setSelectedMonth] = useState("");

    const [categoryOrder, setCategoryOrder] = useState(
        defaultCategories
    );

    const [draggedCategory, setDraggedCategory] = useState(null);

    // Load saved category order
    useEffect(() => {

        const savedOrder = localStorage.getItem("categoryOrder");

        if (savedOrder) {

            try {

                const parsedOrder = JSON.parse(savedOrder);

                if (Array.isArray(parsedOrder)) {

                    setCategoryOrder([
                        ...parsedOrder.filter(
                            category => defaultCategories.includes(category)
                        ),
                        ...defaultCategories.filter(
                            category => !parsedOrder.includes(category)
                        )
                    ]);

                }

            } catch (error) {

                console.error(
                    "Could not load category order:",
                    error
                );

            }

        }

    }, []);

    // Save category order
    useEffect(() => {

        localStorage.setItem(
            "categoryOrder",
            JSON.stringify(categoryOrder)
        );

    }, [categoryOrder]);

    // Fetch transactions from Flask
    useEffect(() => {

        const loadTransactions = async () => {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/transactions",
                    {
                        credentials: "include"
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(
                        data.message || "Failed to load transactions"
                    );

                }

                setTransactions(data);

            } catch (error) {

                console.error(
                    "Failed to load transactions:",
                    error
                );

            } finally {

                setLoading(false);

            }

        };

        loadTransactions();

    }, []);

    // Convert transaction date to YYYY-MM-DD
    const getTransactionDate = (date) => {

        if (!date) {
            return "";
        }

        if (typeof date === "string") {
            return date.slice(0, 10);
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        const year = parsedDate.getFullYear();

        const month = String(
            parsedDate.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            parsedDate.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    };

    // Filter transactions by selected month
    const filteredTransactions = transactions.filter(transaction => {

        // ALL TIME
        if (!selectedMonth) {
            return true;
        }

        const transactionDate = getTransactionDate(
            transaction.transaction_date
        );

        if (!transactionDate) {
            return false;
        }

        const transactionMonth = transactionDate.slice(0, 7);

        return transactionMonth === selectedMonth;

    });

    // Calculate category totals
    const categoryTotals = {};

    filteredTransactions.forEach(transaction => {

        const category = transaction.category || "Other";

        const amount = Number(transaction.amount) || 0;

        if (!categoryTotals[category]) {

            categoryTotals[category] = {
                income: 0,
                expenses: 0
            };

        }

        if (transaction.transaction_type === "Income") {

            categoryTotals[category].income += amount;

        } else if (transaction.transaction_type === "Expense") {

            categoryTotals[category].expenses += amount;

        }

    });

    // Include standard and custom categories
    const allCategories = [
        ...new Set([
            ...categoryOrder,
            ...Object.keys(categoryTotals)
        ])
    ];

    // Sort from highest expenses to lowest expenses
    const sortedCategories = [...allCategories].sort((a, b) => {

        const amountA = categoryTotals[a]?.expenses || 0;

        const amountB = categoryTotals[b]?.expenses || 0;

        return amountB - amountA;

    });

    // Calculate total income
    const totalIncome = filteredTransactions.reduce(
        (total, transaction) => {

            return transaction.transaction_type === "Income"
                ? total + (Number(transaction.amount) || 0)
                : total;

        },
        0
    );

    // Calculate total expenses
    const totalExpenses = filteredTransactions.reduce(
        (total, transaction) => {

            return transaction.transaction_type === "Expense"
                ? total + (Number(transaction.amount) || 0)
                : total;

        },
        0
    );

    // Calculate net savings
    const netTotal = totalIncome - totalExpenses;

    // Currency formatting
    const formatMoney = (amount) => {

        return Number(amount).toLocaleString("en-US", {
            style: "currency",
            currency: "USD"
        });

    };

    // Calculate spending percentage
    const getPercentage = (amount) => {

        if (totalExpenses === 0) {
            return 0;
        }

        return (amount / totalExpenses) * 100;

    };

    // Move categories manually
    const moveCategory = (from, to) => {

        if (
            to < 0 ||
            to >= sortedCategories.length ||
            from === to
        ) {
            return;
        }

        const updatedOrder = [...sortedCategories];

        const [movedCategory] = updatedOrder.splice(from, 1);

        updatedOrder.splice(to, 0, movedCategory);

        setCategoryOrder(updatedOrder);

    };

    // Drag and drop handlers
    const handleDragStart = (category) => {

        setDraggedCategory(category);

    };

    const handleDrop = (targetCategory) => {

        if (
            !draggedCategory ||
            draggedCategory === targetCategory
        ) {
            return;
        }

        const updatedOrder = [...sortedCategories];

        const fromIndex = updatedOrder.indexOf(draggedCategory);

        const toIndex = updatedOrder.indexOf(targetCategory);

        const [movedCategory] = updatedOrder.splice(fromIndex, 1);

        updatedOrder.splice(toIndex, 0, movedCategory);

        setCategoryOrder(updatedOrder);

        setDraggedCategory(null);

    };

    return (

        <div className="categories-page">

            {/* Heading */}

            <div className="heading">

                <h1>Categories</h1>

                <p>
                    Track and organize your finances by category.
                </p>

            </div>

            {/* Month Filter */}

            <div className="categories-toolbar">

                <div>

                    <label htmlFor="category-month">
                        View Period
                    </label>

                    <input
                        id="category-month"
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                    />

                </div>

                <button
                    className={`category-reset-button ${
                        selectedMonth === "" ? "active" : ""
                    }`}
                    onClick={() => setSelectedMonth("")}
                >
                    All Time
                </button>

                <button
                    className={`category-reset-button ${
                        selectedMonth === new Date().toISOString().slice(0, 7)
                            ? "active"
                            : ""
                    }`}
                    onClick={() => setSelectedMonth(
                        new Date().toISOString().slice(0, 7)
                    )}
                >
                    Current Month
                </button>

            </div>


            {/* Financial Summary */}

            <section className="category-stats">

                <div className="card category-stat-card">

                    <div className="category-stat-label">
                        Total Income
                    </div>

                    <div className="category-stat-value income">
                        {formatMoney(totalIncome)}
                    </div>

                </div>

                <div className="card category-stat-card">

                    <div className="category-stat-label">
                        Total Expenses
                    </div>

                    <div className="category-stat-value expense">
                        {formatMoney(totalExpenses)}
                    </div>

                </div>

                <div className="card category-stat-card">

                    <div className="category-stat-label">
                        Net Savings
                    </div>

                    <div className={`category-stat-value ${
                        netTotal >= 0 ? "income" : "expense"
                    }`}>
                        {formatMoney(netTotal)}
                    </div>

                </div>

            </section>


            {/* Categories */}

            <section className="card categories-panel">

                <div className="categories-header">

                    <div>

                        <h2>Category Breakdown</h2>

                        <p>
                            Sorted by highest to lowest spending.
                        </p>

                    </div>

                    <span className="category-count">
                        {sortedCategories.length} Categories
                    </span>

                </div>


                {loading ? (

                    <p className="category-empty">
                        Loading transactions...
                    </p>

                ) : (

                    <div className="category-list">

                        {sortedCategories.map((category, index) => {

                            const totals = categoryTotals[category] || {
                                income: 0,
                                expenses: 0
                            };

                            const percentage = getPercentage(
                                totals.expenses
                            );

                            return (

                                <div
                                    key={category}
                                    className={`category-item ${
                                        draggedCategory === category
                                            ? "dragging"
                                            : ""
                                    }`}
                                    draggable
                                    onDragStart={() => handleDragStart(category)}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={() => handleDrop(category)}
                                    onDragEnd={() => setDraggedCategory(null)}
                                >

                                    {/* Category Information */}

                                    <div className="category-top-row">

                                        <div className="category-title">

                                            <span className="drag-handle">
                                                ⠿
                                            </span>

                                            <span className="category-number">
                                                {index + 1}.
                                            </span>

                                            <h3>{category}</h3>

                                        </div>

                                        <div className="category-controls">

                                            <button
                                                title="Move up"
                                                disabled={index === 0}
                                                onClick={() => moveCategory(
                                                    index,
                                                    index - 1
                                                )}
                                            >
                                                ↑
                                            </button>

                                            <button
                                                title="Move down"
                                                disabled={
                                                    index === sortedCategories.length - 1
                                                }
                                                onClick={() => moveCategory(
                                                    index,
                                                    index + 1
                                                )}
                                            >
                                                ↓
                                            </button>

                                        </div>

                                    </div>


                                    {/* Category Amounts */}

                                    <div className="category-financials">

                                        <div>

                                            <span className="category-detail-label">
                                                Income
                                            </span>

                                            <span className="income">
                                                {formatMoney(totals.income)}
                                            </span>

                                        </div>

                                        <div>

                                            <span className="category-detail-label">
                                                Expenses
                                            </span>

                                            <span className="expense">
                                                {formatMoney(totals.expenses)}
                                            </span>

                                        </div>

                                        <div>

                                            <span className="category-detail-label">
                                                Net
                                            </span>

                                            <span className={
                                                totals.income - totals.expenses >= 0
                                                    ? "income"
                                                    : "expense"
                                            }>
                                                {formatMoney(
                                                    totals.income - totals.expenses
                                                )}
                                            </span>

                                        </div>

                                    </div>


                                    {/* Spending Progress */}

                                    <div className="category-progress-section">

                                        <div className="category-progress-info">

                                            <span>
                                                Spending Distribution
                                            </span>

                                            <span>
                                                {percentage.toFixed(1)}%
                                            </span>

                                        </div>

                                        <div className="category-progress-bar">

                                            <div
                                                className="category-progress-fill"
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            ></div>

                                        </div>

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                )}

            </section>

        </div>

    );

}

export default Categories;
