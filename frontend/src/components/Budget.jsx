
import "./style/budget.css";
import { useEffect, useState } from "react";

function Budget() {

    const today = new Date();

    const [month, setMonth] = useState(
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
    );

    const [budgets, setBudgets] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        category: "Housing",
        budget_limit: ""
    });

    const categories = [
        "Housing",
        "Groceries",
        "Transportation",
        "Utilities",
        "Entertainment",
        "Healthcare",
        "Shopping",
        "Other"
    ];

    // =====================================
    // LOAD BUDGETS
    // =====================================


    const loadBudgets = async () => {

        if (!month) {
            setBudgets([]);
            return;
        }

        const [year, selectedMonth] = month.split("-");

        try {

            const response = await fetch(
                `http://localhost:5000/api/budgets?month=${Number(selectedMonth)}&year=${Number(year)}`,
                {
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load budgets"
                );
            }

            setBudgets(Array.isArray(data) ? data : []);

        } catch (error) {

            console.error("Failed to load budgets:", error);

            setBudgets([]);

        }
    };

    useEffect(() => {
        loadBudgets();
    }, [month]);


    // =====================================
    // CALCULATIONS
    // =====================================

    const totalBudget = budgets.reduce(
        (total, budget) => total + Number(budget.budget_limit),
        0
    );

    const totalSpent = budgets.reduce(
        (total, budget) => total + Number(budget.spent),
        0
    );

    const remaining = totalBudget - totalSpent;

    const usage = totalBudget > 0
        ? (totalSpent / totalBudget) * 100
        : 0;

    const formatMoney = (amount) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(amount);
    };

    // =====================================
    // FORM HANDLING
    // =====================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSaveBudget = async (e) => {

        e.preventDefault();

        const [year, selectedMonth] = month.split("-");

        try {

            const response = await fetch(
                "http://localhost:5000/api/budgets",
                {
                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        category: formData.category,
                        budget_limit: Number(formData.budget_limit),
                        budget_month: Number(selectedMonth),
                        budget_year: Number(year)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to save budget.");
                return;
            }

            setFormData({
                category: "Housing",
                budget_limit: ""
            });

            setShowForm(false);

            await loadBudgets();

        } catch (error) {

            console.error("Budget save error:", error);

            alert("Could not connect to the server.");
        }
    };

    // =====================================
    // DELETE BUDGET
    // =====================================

    const handleDeleteBudget = async (id) => {

        if (!window.confirm("Delete this budget?")) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:5000/api/budgets/${id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to delete budget.");
                return;
            }

            await loadBudgets();

        } catch (error) {

            console.error("Budget deletion error:", error);

            alert("Could not connect to the server.");
        }
    };

    // =====================================
    // RENDER
    // =====================================

    return (
        <div className="budget-page">

            <div className="heading">
                <h1>Budget</h1>
                <p>Manage your spending and stay on track.</p>
            </div>

            {/* Month Selection */}

            <div className="budget-toolbar">

                <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="budget-month"
                />

                <button
                    className="add-budget-button"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? "Cancel" : "+ Add Budget"}
                </button>

            </div>

            {/* Summary Cards */}

            <div className="budget-summary">

                <div className="budget-summary-card">
                    <p>Total Budget</p>
                    <h2>{formatMoney(totalBudget)}</h2>
                </div>

                <div className="budget-summary-card">
                    <p>Total Spent</p>
                    <h2>{formatMoney(totalSpent)}</h2>
                </div>

                <div className="budget-summary-card">
                    <p>Remaining</p>
                    <h2 className={remaining < 0 ? "over-budget" : "positive"}>
                        {formatMoney(remaining)}
                    </h2>
                </div>

            </div>

            {/* Overall Progress */}

            <div className="overall-budget">

                <div className="budget-card-header">
                    <div>
                        <h3>Overall Budget Usage</h3>
                        <p>How much of your budget you've used.</p>
                    </div>

                    <span>{usage.toFixed(1)}%</span>
                </div>

                <div className="budget-progress">
                    <div
                        className={`budget-progress-fill ${usage >= 100 ? "danger" : ""
                            }`}
                        style={{
                            width: `${Math.min(usage, 100)}%`
                        }}
                    />
                </div>

                {usage >= 100 && totalBudget > 0 && (
                    <p className="budget-warning">
                        You've exceeded your overall budget.
                    </p>
                )}

            </div>

            {/* Add Budget Form */}

            {showForm && (

                <form
                    className="budget-form"
                    onSubmit={handleSaveBudget}
                >

                    <h3>Create a Budget</h3>

                    <div className="budget-form-group">

                        <label>Category</label>

                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="budget-form-group">

                        <label>Monthly Spending Limit</label>

                        <input
                            type="number"
                            name="budget_limit"
                            value={formData.budget_limit}
                            onChange={handleChange}
                            placeholder="e.g. 500"
                            min="0.01"
                            step="0.01"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="save-budget-button"
                    >
                        Save Budget
                    </button>

                </form>

            )}

            {/* Category Budgets */}

            <div className="budget-section">

                <div className="budget-section-header">
                    <h2>Category Budgets</h2>
                    <span>{budgets.length} Categories</span>
                </div>

                {budgets.length === 0 ? (

                    <div className="empty-budget">
                        <h3>No budgets yet</h3>
                        <p>
                            Create your first budget to start tracking
                            your monthly expenses.
                        </p>
                    </div>

                ) : (

                    <div className="budget-list">

                        {budgets.map(budget => {

                            const limit = Number(budget.budget_limit);
                            const spent = Number(budget.spent);

                            const percentage = limit > 0
                                ? (spent / limit) * 100
                                : 0;

                            const exceeded = spent > limit;

                            return (

                                <div
                                    className="budget-category-card"
                                    key={budget.id}
                                >

                                    <div className="budget-category-header">

                                        <div>
                                            <h3>{budget.category}</h3>

                                            <p>
                                                {formatMoney(spent)} of{" "}
                                                {formatMoney(limit)}
                                            </p>
                                        </div>

                                        <button
                                            className="delete-budget"
                                            onClick={() => handleDeleteBudget(budget.id)}
                                            aria-label={`Delete ${budget.category} budget`}
                                        >
                                            &times;
                                        </button>

                                    </div>

                                    <div className="budget-progress">

                                        <div
                                            className={`budget-progress-fill ${exceeded ? "danger" : ""
                                                }`}
                                            style={{
                                                width: `${Math.min(percentage, 100)}%`
                                            }}
                                        />

                                    </div>

                                    <div className="budget-category-footer">

                                        <span className={exceeded ? "over-budget" : ""}>
                                            {percentage.toFixed(1)}% used
                                        </span>

                                        <span className={exceeded ? "over-budget" : "positive"}>
                                            {exceeded
                                                ? `${formatMoney(spent - limit)} over budget`
                                                : `${formatMoney(limit - spent)} remaining`
                                            }
                                        </span>

                                    </div>

                                    {percentage >= 80 && (

                                        <p className={
                                            exceeded
                                                ? "budget-warning"
                                                : "budget-notice"
                                        }>
                                            {exceeded
                                                ? "You've exceeded this budget!"
                                                : "You're approaching your spending limit."
                                            }
                                        </p>

                                    )}

                                </div>

                            );

                        })}

                    </div>

                )}

            </div>

        </div>
    );
}

export default Budget;
