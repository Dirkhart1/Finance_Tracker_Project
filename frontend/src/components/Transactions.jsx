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

    const normalizeHeader = (header) => {
        return String(header || "")
            .replace(/^\uFEFF/, "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
    };

    // Find a column using multiple possible bank header names
    const findColumn = (headers, aliases) => {

        return headers.find(header =>
            aliases.includes(normalizeHeader(header))
        );
    };

    // Convert different bank date formats into YYYY-MM-DD
    const parseCSVDate = (value) => {

        if (!value) return "";

        const dateString = String(value).trim();

        // YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss
        const isoMatch = dateString.match(
            /^(\d{4})-(\d{1,2})-(\d{1,2})/
        );

        if (isoMatch) {
            const [, year, month, day] = isoMatch;

            return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
        }

        // MM/DD/YYYY or MM-DD-YYYY
        const usMatch = dateString.match(
            /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
        );

        if (usMatch) {
            const [, month, day, year] = usMatch;

            return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
        }

        // Fallback for other recognizable date formats
        const parsed = new Date(dateString);

        if (Number.isNaN(parsed.getTime())) {
            return "";
        }

        return [
            parsed.getFullYear(),
            String(parsed.getMonth() + 1).padStart(2, "0"),
            String(parsed.getDate()).padStart(2, "0")
        ].join("-");
    };

    // Convert currency strings into numbers
    const parseCSVAmount = (value) => {

        if (value === undefined || value === null || value === "") {
            return NaN;
        }

        let amount = String(value)
            .trim()
            .replace(/[$€£,\s]/g, "");

        // Handle negative amounts represented as (100.00)
        const negative = amount.startsWith("(") && amount.endsWith(")");

        amount = amount.replace(/[()]/g, "");

        const parsed = Number(amount);

        if (!Number.isFinite(parsed)) {
            return NaN;
        }

        return negative ? -Math.abs(parsed) : parsed;
    };

    const handleCSVUpload = (e) => {

        const file = e.target.files[0];

        if (!file) return;

        Papa.parse(file, {

            header: true,
            skipEmptyLines: true,
            transformHeader: header => header.replace(/^\uFEFF/, "").trim(),

            complete: async (results) => {

                const headers = results.meta.fields || [];

                // Supported header variations
                const dateColumn = findColumn(headers, [
                    "date",
                    "postingdate",
                    "transactiondate",
                    "transactiondatetime",
                    "valuedate"
                ]);

                const descriptionColumn = findColumn(headers, [
                    "description",
                    "memo",
                    "details",
                    "transactiondescription",
                    "payee",
                    "merchant",
                    "name",
                    "narrative"
                ]);

                const amountColumn = findColumn(headers, [
                    "amount",
                    "transactionamount",
                    "total",
                    "transactionvalue"
                ]);

                const checkColumn = findColumn(headers, [
                    "check",
                    "checknumber",
                    "checkno",
                    "checknum",
                    "checknumber"
                ]);

                // Optional separate debit/credit columns
                const debitColumn = findColumn(headers, [
                    "debit",
                    "withdrawal",
                    "withdrawals",
                    "moneyout"
                ]);

                const creditColumn = findColumn(headers, [
                    "credit",
                    "deposit",
                    "deposits",
                    "moneyin"
                ]);

                // Optional transaction type column
                const typeColumn = findColumn(headers, [
                    "type",
                    "transactiontype",
                    "debitcredit"
                ]);

                // Validate required columns
                const missingColumns = [];

                if (!dateColumn) missingColumns.push("DATE");
                if (!descriptionColumn) missingColumns.push("DESCRIPTION");

                if (!amountColumn && !debitColumn && !creditColumn) {
                    missingColumns.push("AMOUNT");
                }

                if (missingColumns.length > 0) {

                    alert(
                        "Your CSV is missing required information:\n\n" +
                        missingColumns.join(", ") +
                        "\n\nPlease check your bank's CSV format."
                    );

                    return;
                }

                const importedTransactions = [];

                let skippedRows = 0;

                results.data.forEach(row => {

                    // Parse date
                    const transactionDate = parseCSVDate(
                        row[dateColumn]
                    );

                    // Parse description
                    const description = String(
                        row[descriptionColumn] || ""
                    ).trim();

                    // Parse amount
                    let rawAmount = 0;

                    if (amountColumn) {

                        rawAmount = parseCSVAmount(
                            row[amountColumn]
                        );

                    } else {

                        const debit = debitColumn
                            ? parseCSVAmount(row[debitColumn])
                            : 0;

                        const credit = creditColumn
                            ? parseCSVAmount(row[creditColumn])
                            : 0;

                        rawAmount = Number.isNaN(debit) ||
                            Number.isNaN(credit)
                            ? NaN
                            : Math.abs(credit) - Math.abs(debit);
                    }

                    // Validate transaction
                    if (
                        !transactionDate ||
                        !description ||
                        !Number.isFinite(rawAmount) ||
                        rawAmount === 0
                    ) {
                        skippedRows++;
                        return;
                    }

                    // Determine transaction type
                    const bankType = typeColumn
                        ? String(row[typeColumn] || "").toLowerCase().trim()
                        : "";

                    let transactionType;

                    if (rawAmount < 0) {

                        transactionType = "Expense";

                    } else if (
                        /debit|withdrawal|purchase|expense|payment|outgoing/.test(bankType)
                    ) {

                        transactionType = "Expense";

                    } else {

                        transactionType = "Income";

                    }

                    const transaction = {

                        transaction_type: transactionType,

                        amount: Math.abs(rawAmount),

                        description: description,

                        payee: description,

                        category: "Other",

                        transaction_date: transactionDate,

                        check_number: checkColumn
                            ? String(row[checkColumn] || "").trim()
                            : ""

                    };

                    importedTransactions.push(transaction);

                });

                if (importedTransactions.length === 0) {

                    alert(
                        "No valid transactions were found in the CSV."
                    );

                    return;
                }

                if (accounts.length === 0) {

                    alert("No account is available for importing transactions.");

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
                                transactions: importedTransactions
                            })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {

                        alert(
                            data.message ||
                            "Failed to import CSV."
                        );

                        return;
                    }

                    await loadTransactions();

                    alert(
                        `Successfully imported ${data.inserted} transactions.` +
                        (skippedRows > 0
                            ? `\n${skippedRows} invalid rows were skipped.`
                            : "")
                    );

                } catch (error) {

                    console.error("CSV upload failed:", error);

                    alert("Could not connect to the server.");

                }
            },

            error: (error) => {

                console.error("CSV parsing error:", error);

                alert("There was a problem reading the CSV.");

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