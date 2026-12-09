import "./style/transaction.css";
import { useEffect, useState } from "react";
import Papa from "papaparse";



function Transactions() {

    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        type: "Income",
        description: "",
        payee: "",
        amount: "",
        date: "",
        category: "Other"
    });


    // Pagination
    const [currentPage, setCurrentPage] = useState(1);

    const transactionsPerPage = 8;

    // Calculate which transactions to display
    const indexOfLastTransaction = currentPage * transactionsPerPage;
    const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;

    const currentTransactions = transactions.slice(
        indexOfFirstTransaction,
        indexOfLastTransaction
    );

    // Calculate total number of pages
    const totalPages = Math.ceil(transactions.length / transactionsPerPage);


    const loadAccounts = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/accounts",
                {
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                console.error(data.message);
                return;
            }

            setAccounts(data);

        } catch (error) {

            console.error(
                "Failed to load accounts:",
                error
            );

        }
    };


    useEffect(() => {
        loadTransactions();
        loadAccounts();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddTransaction = async (e) => {

        e.preventDefault();


        if (accounts.length === 0) {
            alert("No account is available.");
            return;
        }
        if (
            !formData.description ||
            !formData.amount ||
            !formData.date
        ) {
            alert("Please fill out all required fields.");
            return;
        }

        try {

            const response = await fetch(
                "http://localhost:5000/api/transactions",
                {
                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        account_id: accounts[0].id,
                        transaction_type: formData.type,
                        amount: parseFloat(formData.amount),
                        description: formData.description,
                        payee: formData.payee || null,
                        transaction_date: formData.date,
                        category: formData.category || "Other"
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to add transaction.");
                return;
            }

            // Get the updated transactions from SQL
            await loadTransactions();

            // Reset form
            setFormData({
                type: "Income",
                description: "",
                payee: "",
                amount: "",
                date: ""
            });

            setShowForm(false);

        } catch (error) {

            console.error(
                "Failed to add transaction:",
                error
            );

            alert("Could not connect to the server.");
        }
    };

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
                console.error(data.message);
                return;
            }

            setTransactions(data);

        } catch (error) {

            console.error(
                "Failed to load transactions:",
                error
            );

        }
    };

    const handleDeleteTransaction = async (transactionId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:5000/api/transactions/${transactionId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to delete transaction.");
                return;
            }

            // Reload transactions from SQL
            await loadTransactions();

            alert("Transaction deleted successfully.");

        } catch (error) {

            console.error("Failed to delete transaction:", error);

            alert("Could not connect to the server.");
        }
    };
    const handleCSVUpload = (e) => {

        const file = e.target.files[0];

        if (!file) {
            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,

            complete: async (results) => {

                const importedTransactions = [];

                results.data.forEach((row) => {

                    const rawAmount = parseFloat(
                        row.AMOUNT
                    );

                    // Skip invalid rows
                    if (
                        !row.DATE ||
                        !row.DESCRIPTION ||
                        Number.isNaN(rawAmount)
                    ) {
                        return;
                    }

                    const [month, day, year] =
                        row.DATE.trim().split("/");

                    const transactionDate =
                        `${year}-${month}-${day}`;

                    const transaction = {

                        transaction_type:
                            rawAmount >= 0
                                ? "Income"
                                : "Expense",

                        amount:
                            Math.abs(rawAmount),

                        description:
                            row.DESCRIPTION.trim(),

                        payee:
                            row.DESCRIPTION.trim(),

                        category: "Other",

                        transaction_date:
                            transactionDate,

                        check_number:
                            row["CHECK #"]?.trim() || ""
                    };

                    importedTransactions.push(
                        transaction
                    );
                });

                if (importedTransactions.length === 0) {

                    alert(
                        "No valid transactions were found in the CSV."
                    );

                    return;
                }

                try {

                    const response = await fetch(
                        "http://localhost:5000/api/transactions/import",
                        {
                            method: "POST",

                            credentials: "include",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify({
                                account_id: accounts[0].id,
                                transactions:
                                    importedTransactions
                            })
                        }
                    );

                    const data =
                        await response.json();

                    if (!response.ok) {

                        alert(
                            data.message ||
                            "Failed to import CSV."
                        );

                        return;
                    }

                    alert(
                        `Successfully imported ${data.inserted} transactions.`
                    );

                    // Reload from SQL
                    await loadTransactions();

                } catch (error) {

                    console.error(
                        "CSV upload failed:",
                        error
                    );

                    alert(
                        "Could not connect to the server."
                    );
                }
            },

            error: (error) => {

                console.error(
                    "CSV parsing error:",
                    error
                );

                alert(
                    "There was a problem reading the CSV."
                );
            }
        });

        // Allow the same file to be selected again
        e.target.value = "";
    };

    const formatDate = (date) => {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        const month = String(
            parsedDate.getUTCMonth() + 1
        ).padStart(2, "0");

        const day = String(
            parsedDate.getUTCDate()
        ).padStart(2, "0");

        const year = parsedDate.getUTCFullYear();

        return `${month}/${day}/${year}`;
    };

    return (
        <>
            <div className="heading">
                <h1>Transactions</h1>
            </div>

            <div className="button-row">

                <button
                    className="add-button"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm
                        ? "Cancel"
                        : "Add Transaction"
                    }
                </button>
                <button className="add-button">
                    <label >Import CSV
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleCSVUpload}
                            hidden
                        />
                    </label>
                </button>


            </div>

            {showForm && (
                <form
                    className="transaction-form"
                    onSubmit={handleAddTransaction}
                >

                    <div className="form-group">

                        <label htmlFor="type">
                            Type
                        </label>

                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                        >
                            <option value="Income">
                                Income
                            </option>

                            <option value="Expense">
                                Expense
                            </option>
                        </select>

                    </div>


                    <div className="form-group">

                        <label htmlFor="description">
                            Description
                        </label>

                        <input
                            id="description"
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="e.g. Groceries"
                        />

                    </div>


                    <div className="form-group">

                        <label htmlFor="payee">
                            Payee
                        </label>

                        <input
                            id="payee"
                            type="text"
                            name="payee"
                            value={formData.payee}
                            onChange={handleChange}
                            placeholder="e.g. Walmart"
                        />

                    </div>


                    <div className="form-group">

                        <label htmlFor="amount">
                            Amount
                        </label>

                        <input
                            id="amount"
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                        />

                    </div>
                    <div className="form-group">
                        <label htmlFor="category">
                            Category
                        </label>

                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            <option value="Housing">Housing</option>
                            <option value="Groceries">Groceries</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Healthcare">Healthcare</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Other">Other</option>
                        </select>

                    </div>

                    <div className="form-group">

                        <label htmlFor="date">
                            Date
                        </label>

                        <input
                            id="date"
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                        />

                    </div>

                    <button
                        className="save-button"
                        type="submit"
                    >
                        Save Transaction
                    </button>

                </form>
            )}


            <div className="table-scroll">
                <table className="transaction-table">

                    <thead>
                        <tr>
                            <th className="type-slot">Type</th>
                            <th className="desc-slot">Description / Payee</th>
                            <th className="amount-slot">Amount</th>
                            <th className="date-slot">Date</th>
                            <th className="action-slot"> </th>
                        </tr>
                    </thead>

                    <tbody>
                        {currentTransactions.map((transaction) => (

                            <tr key={transaction.id}>

                                <td className="type-slot">
                                    {transaction.transaction_type}
                                </td>

                                <td className="desc-slot">
                                    {transaction.description}
                                </td>

                                <td
                                    className={`amount-slot ${transaction.transaction_type === "Income"
                                        ? "income"
                                        : "expense"
                                        }`}
                                >
                                    {transaction.transaction_type === "Income"
                                        ? "+"
                                        : "-"
                                    }
                                    ${Number(transaction.amount).toFixed(2)}
                                </td>

                                <td className="date-slot">
                                    {formatDate(transaction.transaction_date)}
                                </td>
                                
                                <td className="action-slot">
                                    <button
                                        className="delete-button"
                                        onClick={() => handleDeleteTransaction(transaction.id)}
                                        title="Delete transaction"
                                    >
                                        X
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>

                </table>
            </div>
            <div className="pagination">

                {Array.from({ length: totalPages }, (_, index) => (

                    <button
                        key={index + 1}
                        className={currentPage === index + 1 ? "active" : ""}
                        onClick={() => setCurrentPage(index + 1)}
                    >
                        {index + 1}
                    </button>

                ))}

            </div>
        </>
    );
}

export default Transactions;