import "./style/transaction.css"


function Transactions() {
    return (
        <>
            <div className="heading">
                <h1>Transactions Tab</h1>
            </div>
            <div className="button-row">
                <button className="add-button">
                    Add Transaction
                    </button>
            </div>
            <table className="transaction-table">
                <tbody>
                    <tr>
                        <th className="type-slot">Type</th>
                        <th className="desc-slot">Description / Payee</th>
                        <th className="amount-slot">Amount</th>
                        <th className="date-slot">Date</th>
                    </tr>
                    <tr>
                        <td className="type-slot">Income</td>
                        <td className="desc-slot">Salary</td>
                        <td className="amount-slot">+445.00</td>
                        <td className="date-slot">09/16/2026</td>
                    </tr>
                </tbody>

            </table>
        </>

    )
}

export default Transactions

