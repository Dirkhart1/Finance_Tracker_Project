
import { useEffect, useState } from 'react';

function Overview() {

    const [accounts, setAccounts] = useState([]);
    const [savings, setSavings] = useState([]);
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");
    const [saving_rates, setRate] = useState({});
    const [transactions, setTransactions] = useState([]);

    // Get current month and year
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    // Fetch transactions
    useEffect(() => {
        fetch("http://localhost:5000/api/transactions", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                console.log("Transactions:", data);
                setTransactions(data);
            })
            .catch(error => {
                console.error("Error fetching transactions:", error);
            });
    }, []);

    // Fetch accounts
    useEffect(() => {
        fetch("api/accounts", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                console.log("Accounts:", data);
                setAccounts(data);
            })
            .catch(error => {
                console.error("Error fetching accounts:", error);
            });
    }, []);

    // Fetch savings
    useEffect(() => {
        fetch("api/savings", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                return response.json();
            })
            .then(data => {
                console.log("Savings:", data);
                setSavings(data);
            })
            .catch(error => {
                console.error("Error fetching savings:", error);
            });
    }, []);

    // Calculate total account balance
    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance),
        0
    );

    // Filter transactions from the current month
    const currentMonthTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(
            transaction.transaction_date
        );

        return (
            transactionDate.getMonth() + 1 === currentMonth &&
            transactionDate.getFullYear() === currentYear
        );
    });

    // Calculate current month's expenses
    const totalExpense = currentMonthTransactions.reduce(
        (total, transaction) => {
            if (
                transaction.transaction_type === "Expense" ||
                transaction.transaction_type === "Payment"
            ) {
                return total + Number(transaction.amount);
            }

            return total;
        },
        0
    );

    // Calculate current month's income
    const totalIncome = currentMonthTransactions.reduce(
        (total, transaction) => {
            if (transaction.transaction_type === "Income") {
                return total + Number(transaction.amount);
            }

            return total;
        },
        0
    );

    // Current month's net savings
    const totalSavings = totalIncome - totalExpense;

    // Savings rate
    const savingsRate = totalIncome > 0
        ? (totalSavings / totalIncome) * 100
        : 0;

    // Category colors
    const categoryColors = {
        Housing: "#28AD88",
        Groceries: "#79CBA9",
        Transportation: "#668FC4",
        Utilities: "#E97878",
        Healthcare: "#EFC66D",
        Entertainment: "#A5B8AE",
        Shopping: "#9277B8",
        Other: "#899A91"
    };

    // Calculate spending totals
    const spendingTotals = transactions
        .filter(transaction =>
            transaction.transaction_type === "Expense" ||
            transaction.transaction_type === "Payment"
        )
        .reduce((totals, transaction) => {
            const category = transaction.category || "Other";

            totals[category] =
                (totals[category] || 0) +
                Number(transaction.amount);

            return totals;
        }, {});

    // Total spending
    const totalSpending = Object.values(spendingTotals)
        .reduce((total, amount) => total + amount, 0);

    // Spending breakdown
    const spendingBreakdown = Object.entries(spendingTotals)
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: totalSpending > 0
                ? (amount / totalSpending) * 100
                : 0,
            color: categoryColors[category] || "#899A91"
        }))
        .sort((a, b) => b.amount - a.amount);

    // Generate donut chart gradient
    let currentAngle = 0;

    const donutGradient = spendingBreakdown.length > 0
        ? `conic-gradient(${spendingBreakdown.map(item => {
            const start = currentAngle;
            currentAngle += item.percentage;

            return `${item.color} ${start}% ${currentAngle}%`;
        }).join(", ")})`
        : "#DDE5E0";


    // Format currency
    const formatCurrency = (amount) =>
        Number(amount).toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });


    // =========================================
    // MONTHLY NET GAIN GRAPH
    // =========================================

    // Automatically scale based on highest positive net gain
    const maxGain = Math.max(
        1,
        ...Array.from({ length: 9 }, (_, index) =>
            Math.max(
                0,
                Number(saving_rates[`amount${index + 1}`]) || 0
            )
        )
    );

    // Calculate monthly bar heights
    const monthlyGains = Array.from({ length: 9 }, (_, index) => {

        const amount =
            Number(saving_rates[`amount${index + 1}`]) || 0;

        return {
            amount,
            month: saving_rates[`mon${index + 1}`],
            year: saving_rates[`year${index + 1}`],

            height: Math.abs(amount) / maxGain * 100
        };
    });


    // Submit selected month and year
    const handleManual = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch('/api/bargraph', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    month,
                    year
                })
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message);
                return;
            }

            setRate(data);

        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    };


    // Move graph one month backward
    const handleLeftArrow = async (e) => {
        e.preventDefault();

        if (typeof saving_rates.amount5 === "undefined") {
            alert("Enter the month and year, then click 'Submit'.");
            return;
        }

        let prevYear = 0;

        if (Number(month) < 2) {
            prevYear = 12;
        }

        const newMonth = Number(month) - 1 + prevYear;
        const newYear = Number(year) - (prevYear === 12 ? 1 : 0);

        setMonth(newMonth.toString());
        setYear(newYear.toString());

        try {
            const res = await fetch('/api/bargraph', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    newMonth,
                    newYear
                })
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message);
                return;
            }

            setRate(data);

        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    };


    // Move graph one month forward
    const handleRightArrow = async (e) => {
        e.preventDefault();

        if (typeof saving_rates.amount5 === "undefined") {
            alert("Enter the month and year, then click 'Submit'.");
            return;
        }

        let nextYear = 0;

        if (Number(month) > 11) {
            nextYear = 12;
        }

        const newMonth = Number(month) + 1 - nextYear;
        const newYear = Number(year) + (nextYear === 12 ? 1 : 0);

        setMonth(newMonth.toString());
        setYear(newYear.toString());

        try {
            const res = await fetch('/api/bargraph', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    newMonth,
                    newYear
                })
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message);
                return;
            }

            setRate(data);

        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    };


    return (
        <>

            <div className="heading">
                <h1>Financial Overview</h1>
                <p>Financial snapshot</p>
            </div>


            {/* STAT CARDS */}

            <section className="stats">

                {/* Total Income */}

                <div className="card stat-card">

                    <div className="stat-label">
                        Total Income
                    </div>

                    <div className="stat-value">
                        {formatCurrency(totalIncome)}
                    </div>

                    <div className="stat-meta">
                        {currentDate.toLocaleString("en-US", {
                            month: "long",
                            year: "numeric"
                        })}
                    </div>

                </div>


                {/* Total Expenses */}

                <div className="card stat-card">

                    <div className="stat-label">
                        Total Expenses
                    </div>

                    <div className="stat-value">
                        {formatCurrency(totalExpense)}
                    </div>

                    <div className="stat-meta">
                        {currentDate.toLocaleString("en-US", {
                            month: "long",
                            year: "numeric"
                        })}
                    </div>

                </div>


                {/* Net Savings */}

                <div className="card stat-card">

                    <div className="stat-label">
                        Net Savings
                    </div>

                    <div className="stat-value">
                        {formatCurrency(totalSavings)}
                    </div>

                    <div className="stat-meta">
                        {savingsRate.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}% savings rate
                    </div>

                </div>

            </section>


            {/* DASHBOARD CONTENT */}

            <section className="dashboard-grid">


                {/* MONTHLY NET GAIN GRAPH */}

                <div className="card panel">

                    <div className="panel-header">

                        <div>

                            <h2 className="panel-title">
                                Monthly Net Gains ($)
                            </h2>

                            <div className="panel-subtitle">
                                Income minus expenses and payments
                            </div>

                        </div>


                        <div className="topTextBar">

                            Year:

                            <input
                                type="number"
                                id="year"
                                placeholder="2026"
                                value={year}
                                min="1000"
                                max="9999"
                                onChange={(e) => setYear(e.target.value)}
                            />

                            Month:

                            <input
                                type="number"
                                id="month"
                                placeholder="12"
                                value={month}
                                min="1"
                                max="12"
                                onChange={(e) => setMonth(e.target.value)}
                            />

                        </div>


                        <button
                            type="button"
                            className="submit-button"
                            id="manual"
                            onClick={handleManual}
                        >
                            Submit
                        </button>


                        <button
                            className="arrow-button"
                            type="button"
                            onClick={handleLeftArrow}
                        >
                            🡄
                        </button>


                        <button
                            className="arrow-button"
                            type="button"
                            onClick={handleRightArrow}
                        >
                            🡆
                        </button>

                    </div>


                    {/* GRAPH */}

                    <div className="chart">

                        {/* Y-axis labels */}

                        <div className="chart-grid">

                            {[100, 75, 50, 25, 0].map(percentage => (

                                <div
                                    className="chart-line"
                                    key={percentage}
                                >

                                </div>

                            ))}

                        </div>


                        {/* Monthly bars */}

                        <div className="bars">

                            {monthlyGains.map((item, index) => (

                                <div
                                    className="bar-container"
                                    key={index}
                                >

                                    {/* Amount above bar */}

                                    <div
                                        className="bar-value"
                                        style={{
                                            bottom: item.amount >= 0
                                                ? `${item.height}%`
                                                : "auto",

                                            top: item.amount < 0
                                                ? "100%"
                                                : "auto"
                                        }}
                                    >
                                        {formatCurrency(item.amount)}
                                    </div>


                                    {/* Bar */}

                                    <div
                                        className="bar"
                                        style={{
                                            height: `${item.height}%`,
                                            backgroundColor:
                                                item.amount < 0
                                                    ? "#E97878"
                                                    : "#28AD88",

                                            transform: item.amount < 0
                                                ? "scaleY(-1)"
                                                : "none",

                                            transformOrigin: "bottom"
                                        }}
                                        title={
                                            `Net gained: ${formatCurrency(item.amount)}`
                                        }
                                    />

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* MONTH LABELS */}

                    <div className="chart-labels">

                        {monthlyGains.map((item, index) => (

                            <span key={index}>

                                {item.month || ""}

                                <br />

                                {item.year || ""}

                            </span>

                        ))}

                    </div>

                </div>



                {/* SPENDING BREAKDOWN */}

                <div className="card panel">

                    <div className="panel-header">

                        <div>

                            <h2 className="panel-title">
                                Spending Breakdown
                            </h2>

                            <div className="panel-subtitle">
                                All Transactions
                            </div>

                        </div>

                    </div>


                    <div className="breakdown">


                        {/* DYNAMIC DONUT CHART */}

                        <div
                            className="donut"
                            style={{
                                background: donutGradient
                            }}
                        />


                        {/* CATEGORY LEGEND */}

                        <div className="breakdown-list">

                            {spendingBreakdown.length > 0 ? (

                                spendingBreakdown.map((item) => (

                                    <div
                                        className="breakdown-item"
                                        key={item.category}
                                    >

                                        <div className="breakdown-name">

                                            <span
                                                className="dot"
                                                style={{
                                                    backgroundColor: item.color
                                                }}
                                            />

                                            {item.category}

                                        </div>


                                        <span className="breakdown-value">

                                            {formatCurrency(item.amount)}

                                        </span>

                                    </div>

                                ))

                            ) : (

                                <div className="breakdown-item">
                                    No expenses recorded.
                                </div>

                            )}

                        </div>

                    </div>

                </div>

            </section>

        </>
    );
}

export default Overview;
