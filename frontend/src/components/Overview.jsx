import { useEffect, useState } from 'react';

function Overview() {

    const [accounts, setAccounts] = useState([]);
    const [savings, setSavings] = useState([]);
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");
    const [saving_rates, setRate] = useState({});

    useEffect(() => {
        fetch("api/accounts", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status} `);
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
    useEffect(() => {
        fetch("api/savings", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('HTTP error: ${ response.status }');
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
    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance),
        0
    );
    const totalSavings = savings.reduce((total, saving) => total +
        Number(saving.earnings) - Number(saving.expenses),
        0
    );
    const totalExpense = savings.reduce(
        (total, saving) => total + Number(saving.expenses),
        0
    );
    const savingsRate = savings.reduce((total, saving) => total +
        (totalSavings / Number(saving.earnings)) * 100, 0);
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
            }
            setRate(data);
        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    };
    /*   These synchronized set of commands allow the user to click on a button
       with a picture of a left arrow on it, in order to shift the bar graph by
       one month to the left.
    */
    const handleLeftArrow = async (e) => {
        e.preventDefault();
        if (typeof saving_rates.perc5 === "undefined") {
            alert("Enter the month and year, then click 'Submit'.");
        }
        let prevYear = 0;
        let decYear = 0;
        if (Number(month) < 2) {
            prevYear = prevYear + 12;
            decYear--;
        }
        const newMonth = Number(month) - 1 + prevYear;
        setMonth(newMonth.toString());
        const newYear = Number(year) + decYear;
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
            setRate(data);
        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    };
    /*   These synchronized set of commands allow the user to click on a button
       with a picture of a right arrow on it, in order to shift the bar graph by
       one month to the right.
    */
    const handleRightArrow = async (e) => {
        e.preventDefault();
        if (typeof saving_rates.perc5 === "undefined") {
            alert("Enter the month and year, then click 'Submit'.");
        }
        let nextYear = 0;
        let incYear = 0;
        if (Number(month) > 11) {
            nextYear = nextYear + 12;
            incYear++;
        }
        const newMonth = Number(month) + 1 - nextYear;
        setMonth(newMonth.toString());
        const newYear = Number(year) + incYear;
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
            setRate(data);
        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    }
    return (
        <>
            <div className="heading">
                <h1>Financial Overview</h1>
                <p>September 2026 · Financial snapshot</p>
            </div>

            {/* Stat Cards */}

            <section className="stats">

                <div className="card stat-card">
                    <div className="stat-label">
                        Total Balance
                    </div>

                    <div className="stat-value">
                        ${totalBalance.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    </div>

                    <div className="stat-meta">
                        Sep 2026
                    </div>
                </div>


                <div className="card stat-card">
                    <div className="stat-label">
                        Total Expenses
                    </div>

                    <div className="stat-value">
                        ${totalExpense.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    </div>
                    <div className="stat-meta">
                        Sep 2026
                    </div>
                </div>


                <div className="card stat-card">
                    <div className="stat-label">
                        Net Savings
                    </div>

                    <div className="stat-value">
                        ${totalSavings.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    </div>

                    <div className="stat-meta">
                        {savingsRate.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}% savings rate
                    </div>
                </div>


                <div className="card stat-card">
                    <div className="stat-label">
                        Net Worth
                    </div>

                    <div className="stat-value">
                        $308,770
                    </div>

                    <div className="stat-meta">
                        +$4,210 this month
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
                                Saving Rates (%)
                            </h2>

                            <div className="panel-subtitle">
                                By a Monthly basis
                            </div>
                        </div>
                        <div className="topTextBar">
                            Year:
                            <input
                                type="text"
                                id="year"
                                placeholder="(YYYY)"
                                value={year}
                                required
                                onChange={(e) => setYear(e.target.value)}
                            />

                            Month:
                            <input
                                type="text"
                                id="month"
                                placeholder="(MM)"
                                value={month}
                                required
                                onChange={(e) => setMonth(e.target.value)}
                            />
                        </div>
                        <button type="submit" id="manual" onClick={handleManual}>Submit</button>
                        <button type="submit" onClick={handleLeftArrow}>⬅️ </button>
                        <button type="submit" onClick={handleRightArrow}>➡️ </button>
                    </div>
                    <div className="chart">
                        <div className="chart-grid">
                            <div className="chart-line">500</div>
                            <div className="chart-line">400</div>
                            <div className="chart-line">300</div>
                            <div className="chart-line">200</div>
                            <div className="chart-line">100</div>
                        </div>

                        <div className="bars">

                            <div className="bar" style={{ height: saving_rates.perc1 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc2 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc3 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc4 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc5 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc6 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc7 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc8 * 100 + "%" }}></div>
                            <div className="bar" style={{ height: saving_rates.perc9 * 100 + "%" }}></div>

                        </div>

                    </div>

                    <div className="chart-labels">
                        <span>{saving_rates.mon1}<br />{saving_rates.year1}</span>
                        <span>{saving_rates.mon2}<br />{saving_rates.year2}</span>
                        <span>{saving_rates.mon3}<br />{saving_rates.year3}</span>
                        <span>{saving_rates.mon4}<br />{saving_rates.year4}</span>
                        <span>{saving_rates.mon5}<br />{saving_rates.year5}</span>
                        <span>{saving_rates.mon6}<br />{saving_rates.year6}</span>
                        <span>{saving_rates.mon7}<br />{saving_rates.year7}</span>
                        <span>{saving_rates.mon8}<br />{saving_rates.year8}</span>
                        <span>{saving_rates.mon9}<br />{saving_rates.year9}</span>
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
                                <span className="breakdown-value">$2,400</span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Food
                                </div>
                                <span className="breakdown-value">$1,100</span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Transport
                                </div>
                                <span className="breakdown-value">$680</span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Healthcare
                                </div>
                                <span className="breakdown-value">$420</span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Entertainment
                                </div>
                                <span className="breakdown-value">$310</span>
                            </div>

                            <div className="breakdown-item">
                                <div className="breakdown-name">
                                    <span className="dot"></span>
                                    Other
                                </div>
                                <span className="breakdown-value">$990</span>
                            </div>

                        </div>

                    </div>

                </div>

            </section>

        </>
    );
}
export default Overview;