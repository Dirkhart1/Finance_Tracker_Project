import "./style/budget.css"
function Budget() {
    return (
        <>
        <h1>Budget Tab</h1>
            <div clasName="button-row">
                <button className="add-budget-button">
                    +
                </button>
            </div>
            <div>
                <div clasName="budget-box">
                    <p>name</p>
                    <p>amount</p>
                    <p>limit</p>
                </div>
            </div>
        </>
    )
}

export default Budget