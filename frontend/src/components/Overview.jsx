import { useEffect, useState } from 'react';

function Overview() {

    const [accounts, setAccounts] = useState([]);
    const [savings, setSavings] = useState([]);
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");
    const [saving_rates, setRate] = useState({});
    const [bar_switch, setSwitch] = useState(0);
    const [max_expense, setMax] = useState(500);
    const [transactions, setTransactions] = useState([]);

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

    // Filter and group expenses by category
    const spendingTotals = transactions
        .filter(transaction => {
            if (transaction.transaction_type !== "Expense") {
                return false;
            }

            // If a month and year are entered, filter by that period
            if (month && year) {
                const transactionMonth = String(
                    transaction.transaction_date
                ).slice(0, 7);

                return transactionMonth ===
                    `${year}-${String(month).padStart(2, "0")}`;
            }

            return true;
        })
        .reduce((totals, transaction) => {
            const category = transaction.category || "Other";

            totals[category] =
                (totals[category] || 0) +
                Number(transaction.amount);

            return totals;
        }, {});

    // Convert category totals into chart data
    const totalSpending = Object.values(spendingTotals)
        .reduce((total, amount) => total + amount, 0);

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

    // Generate the donut chart's gradient
    let currentAngle = 0;

    const donutGradient = spendingBreakdown.length > 0
        ? `conic-gradient(${spendingBreakdown.map(item => {
            const start = currentAngle;
            currentAngle += item.percentage;

            return `${item.color} ${start}% ${currentAngle}%`;
        }).join(", ")})`
        : "#DDE5E0";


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
                    year,
                    max_expense,
                    bar_switch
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
                    newYear,
                    max_expense,
                    bar_switch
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
                    newYear,
                    max_expense,
                    bar_switch
                })
            });
            const data = await res.json();
            setRate(data);
        } catch (error) {
            console.error("request error:", error);
            alert("Could not connect to server");
        }
    }
    const barSwitch = async(e) => {
    	e.preventDefault();
    	if(bar_switch + 1 > 1)
    	  {
    	  setSwitch(0);
    	  try{
      		  const res = await fetch('/api/bargraph', {
    			  method: "POST",
    			  headers: {
    				  "Content-Type": "application/json"
    			  },
    			  credentials: "include",
    			  body: JSON.stringify({
    				  month,
    				  year,
    				  max_expense,
    				  bar_switch: bar_switch - 1
    			  })
    		  });
    	  const data = await res.json();
    	  setRate(data);
    	  } catch(error) {
    	      console.error("request error:", error);
    	      alert("Could not connect to server");
    	  }
    	  }
    	else
    	  {
    	  setSwitch(1);
    	  try{
      		  const res = await fetch('/api/bargraph', {
    			  method: "POST",
    			  headers: {
    				  "Content-Type": "application/json"
    			  },
    			  credentials: "include",
    			  body: JSON.stringify({
    				  month,
    				  year,
    				  max_expense,
    				  bar_switch: bar_switch + 1
    			  })
    		  });
    	  const data = await res.json();
    	  setRate(data);
    	  } catch(error) {
    	      console.error("request error:", error);
    	      alert("Could not connect to server");
    	  }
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

{/*  work area  */}
                {/* Chart */}
                <div className="card panel">

                    <div className="panel-header">
                        <div>
                            <h2 className="panel-title">
                                {bar_switch === 1 ? "Savings Rates (%)" : "Expenses ($)"}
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

                            <br/>Month:
                            <input
                                type="text"
                                id="month"
                                placeholder="(MM)"
                                value={month}
                                required
                                onChange={(e) => setMonth(e.target.value)}
                            />
                            {bar_switch === 1 ? "" : 
                                <>
                                    <br/>Max Expense:
                                    <input
                                        type="text"
                                        id="expense"
                                        placeholder="(integer value)"
                                        value={max_expense}
                                        required
                                        onChange={(e) => setMax(e.target.value)}
                                    />                                   
                                </>}
                        </div>
                        <button type="submit" id="manual" onClick={barSwitch}>{bar_switch === 1 ? "Expenses" : "Savings"}</button>
                        <button type="submit" id="manual" onClick={handleManual}>Submit</button>
                        <button type="submit" onClick={handleLeftArrow}>⬅️ </button>
                        <button type="submit" onClick={handleRightArrow}>➡️ </button>
                    </div>
                    <div className="chart">
                        <div className="chart-grid">
                            {bar_switch === 1 ? 
                            ([100, 75, 50, 25, 0].map(value => (
                            	<div className="chart-line" key={value}>{value}%</div>
                            )))  :
                            ([max_expense, max_expense * 3 / 4, max_expense / 2, max_expense / 4, 0].map((value, index) => (
                            	<div className="chart-line" key={index}>{value}$</div>
                            ))
                            
                            )}
                        </div>

                        <div className="bars">
                            {bar_switch === 1 ?
                            (
                            Array.from({length: 9}, (_, index) =>(
                            	<div className="bar" key={index} style={{ height: `${saving_rates[`perc${index + 1}`] * 100}%` }}></div>
                            )
                            )) 
                            :
                            (
                            Array.from({length: 9}, (_, index) =>(
                                <div className="bar" key={index} style={{ height: `${saving_rates[`perc${index + 1}`] <= Number(max_expense) ? saving_rates[`perc${index + 1}`] / max_expense * 100 : 0}%` }}></div>
                            )	
                            ))}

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
{/* work area  */}

                {/* Breakdown */}

                <div className="card panel">

                    <div className="panel-header">
                        <div>
                            <h2 className="panel-title">
                                Spending Breakdown
                            </h2>

                            <div className="panel-subtitle">
                                {month && year
                                    ? new Date(
                                        Number(year),
                                        Number(month) - 1
                                    ).toLocaleString("en-US", {
                                        month: "long",
                                        year: "numeric"
                                    })
                                    : "All Transactions"
                                }
                            </div>
                        </div>
                    </div>

                    <div className="breakdown">

                        {/* Dynamic Donut Chart */}

                        <div
                            className="donut"
                            style={{
                                background: donutGradient
                            }}
                        ></div>

                        {/* Dynamic Category Legend */}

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
                                            ></span>

                                            {item.category}

                                        </div>

                                        <span className="breakdown-value">
                                            {item.amount.toLocaleString("en-US", {
                                                style: "currency",
                                                currency: "USD"
                                            })}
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