import { useEffect, useState } from 'react';

function Overview() {

    const [accounts, setAccounts] = useState([]);

    const [overview, setOverview] = useState({
        total_income: 0,
        total_expenses: 0,
        net_savings: 0
    });


    useEffect(() => {

        // Get accounts
        fetch("api/accounts", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(
                        `HTTP error: ${response.status}`
                    );
                }
                return response.json();
            })

            .then(data => {
                console.log("Accounts:", data);
                setAccounts(data);
            })

            .catch(error => {
                console.error(
                    "Error fetching accounts:",
                    error
                );
            });


        // Get overview information
        fetch("api/overview", {
            credentials: "include"
        })
            .then(response => {

                if (!response.ok) {
                    throw new Error(
                        `HTTP error: ${response.status}`
                    );
                }
                return response.json();
            })

            .then(data => {
                console.log("Overview:", data);
                setOverview(data);
            })

            .catch(error => {
                console.error(
                    "Error fetching overview:",
                    error
                );
            });
    }, []);


    // Calculate total balance from accounts
    const totalBalance = accounts.reduce(
        (total, account) =>
            total + Number(account.balance),
        0
    );

    // Calculate savings rate
    const savingsRate =
        overview.total_income > 0
            ? (
                (overview.net_savings /
                    overview.total_income) * 100
            ).toFixed(1)
            : "0.0";

    return (
        <>
            <div className="heading">
                <h1> Financial Overview </h1>
                <p> September 2026 · Financial snapshot </p>
            </div>


            {/* Stat Cards */}
            <section className="stats">

                {/* Total Balance */}
                <div className="card stat-card">
                    <div className="stat-label">
                        Total Balance
                    </div>
                    <div className="stat-value">
                        ${totalBalance.toLocaleString(
                            "en-US",
                            {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            }
                        )}
                    </div>
                    <div className="stat-meta">
                        Sep 2026
                    </div>
                </div>

                {/* Total Income */}
                <div className="card stat-card">
                    <div className="stat-label">
                        Total Income
                    </div>
                    <div className="stat-value">
                        ${overview.total_income.toLocaleString(
                            "en-US",
                            {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            }
                        )}
                    </div>
                    <div className="stat-meta">
                        Sep 2026
                    </div>
                </div>

                {/* Total Expenses */}
                <div className="card stat-card">
                    <div className="stat-label">
                        Total Expenses
                    </div>
                    <div className="stat-value">
                        ${overview.total_expenses.toLocaleString(
                            "en-US",
                            {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            }
                        )}
                    </div>
                    <div className="stat-meta">
                        Sep 2026
                    </div>
                </div>


                {/* Net Savings */}
                <div className="card stat-card">
                    <div className="stat-label">
                        Net Savings
                    </div>
                    <div className="stat-value">
                        ${overview.net_savings.toLocaleString(
                            "en-US",
                            {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            }
                        )}
                    </div>
                    <div className="stat-meta">
                        {savingsRate}% savings rate
                    </div>
                </div>
            </section>


            {/* Dashboard Content */}
            <section className="dashboard-grid">
                {/* Chart */}
                <div className="card panel">
                    <div className="panel-header">
                        <div>
                            <h2 className="panel-title">
                                Income vs Expenses
                            </h2>
                            <div className="panel-subtitle">
                                Monthly comparison
                            </div>
                        </div>
                    </div>

                    <div className="chart">
                        <div className="chart-grid">
                            <div className="chart-line"></div>
                            <div className="chart-line"></div>
                            <div className="chart-line"></div>
                            <div className="chart-line"></div>
                            <div className="chart-line"></div>
                        </div>

                        <div className="bars">
                            <div
                                className="bar"
                                style={{ height: '48%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '56%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '43%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '67%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '74%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '61%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '82%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '72%' }}
                            ></div>

                            <div
                                className="bar"
                                style={{ height: '90%' }}
                            ></div>
                        </div>
                    </div>


                    <div className="chart-labels">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May</span>
                        <span>Jun</span>
                        <span>Jul</span>
                        <span>Aug</span>
                        <span>Sep</span>
                    </div>
                </div>


                {/* Breakdown */}
                <div className="card panel">
                    <div className="panel-header">
                        <div>
                            <h2 className="panel-title">
                                Spending Breakdown
                            </h2>
                            <div className="panel-subtitle">
                                September 2026
                            </div>
                        </div>
                    </div>

                    <div className="breakdown">
                        <div className="donut"></div>
                        <div className="breakdown-list">
                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Housing
                                </div>
                                <span className="breakdown-value">
                                    $2,400
                                </span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Food
                                </div>
                                <span className="breakdown-value">
                                    $1,100
                                </span>
                            </div>


                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Transport
                                </div>
                                <span className="breakdown-value">
                                    $680
                                </span>
                            </div>


                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Healthcare
                                </div>
                                <span className="breakdown-value">
                                    $420
                                </span>
                            </div>


                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Entertainment
                                </div>
                                <span className="breakdown-value">
                                    $310
                                </span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Other
                                </div>
                                <span className="breakdown-value">
                                    $990
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Overview;