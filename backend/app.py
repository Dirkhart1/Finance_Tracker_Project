from flask import Flask, request, jsonify, session
from flask_cors import CORS
import mysql.connector
import secrets
import re
from decimal import Decimal, InvalidOperation

app = Flask(__name__)

app.secret_key = secrets.token_hex(32)

CORS(app,

    supports_credentials=True,
    origins=[
            "http://localhost:5173",
            "http://10.67.191.50:5173"
            ]
)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False  # True when using HTTPS
)

def validate_password(password):
    if len(password) < 8 or len(password) > 16:
        return False

    if not re.search(r"[A-Z]", password):
        return False

    if not re.search(r"[a-z]", password):
        return False

    if not re.search(r"[0-9]", password):
        return False

    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return False

    return True

@app.route("/login", methods=["POST"])

def login():
    data = request.get_json()

    user = data.get("user")
    password = data.get("password")

    connection = mysql.connector.connect(
        host = "db",
        port = "3306", 
        database = "finance",
        user = "visitor",
        password = "12345")
    
    if not connection:
        return jsonify({
            "message": "Server encountered an error"
        }), 401
    
    #   Create an object called 'stmt' that has member functions that help
    #   it to interact with the database.
    stmt = connection.cursor()
    query = """
        SELECT username, password, id
        FROM users
        WHERE username = %s
        """

    #   The member function 'execute()' provides an sql statement
    #   to the database server and mysql executes it.
    stmt.execute(query, (user,))

    #   The member function 'fetchone()' fetches one row from the
    #    results outputed from the execution of the previously sent sql statement.
    row = stmt.fetchone()

    #   Close stmt's connection to the sql server.
    stmt.close()
    #   Sign out or close the connection to the sql server.

    connection.close()
    # User doesn't exist
    if row is None:
        return jsonify({
            "message": "Invalid username or password"
        }), 401

    stored_username = row[0]
    stored_password = row[1]
    stored_id = row[2]

    if password != stored_password:
        return jsonify({
            "message": "Invalid username or password"
        }), 401

    # Create the login session
    session["user"] = stored_username
    session["id"] = stored_id

    return jsonify({
        "message": "Login successful",
        "user": stored_username,
    }), 200

@app.route("/register", methods=["POST"])

def register():
    data = request.get_json()

    user = data.get("user")
    password = data.get("password")

    if not validate_password(password):
        return jsonify({
            "message": "Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one digit, and one special character."
        }), 400

    connection = mysql.connector.connect(
        host = "db",
        port = "3306", 
        database = "finance",
        user = "visitor",
        password = "12345")    
    
    if not connection:
        return jsonify({
            "message": "Server encountered an error"
        }), 401

    stmt = connection.cursor()
    query = """
        INSERT INTO users (username, password)
        VALUES (%s, %s)
        """

    stmt.execute(query, (user, password))
    # Get the auto-generated user ID
    user_id = stmt.lastrowid

    # Insert account using that user ID
    query = """
        INSERT INTO accounts
            (user_id, name, account_type, balance, currency_type)
        VALUES (%s, %s, %s, %s, %s)
    """

    stmt.execute(
        query,
        (user_id, user, 'checkings', '0', 'USD')
    )
    connection.commit()


    stmt.close()
    connection.close()

    return jsonify({
            "message": "User Created"
        }), 200

@app.route("/me", methods=["GET"])
def me():
    if "user" not in session:
        return jsonify({
            "logged_in": False
        }), 401

    return jsonify({
        "logged_in": True,
        "user": session["user"],
        "id" : session["id"]
    }), 200


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "message": "Logged out successfully"
    }), 200


@app.route("/api/accounts")
def get_accounts():


    if "id" not in session:
        return jsonify({
            "message": "Not logged in"
        }), 401

    user_id = session["id"]

    connection = mysql.connector.connect(
            host = "db",
            port = "3306", 
            database = "finance",
            user = "visitor",
            password = "12345")    
    
    stmt = connection.cursor(dictionary=True)

    query = """
        SELECT id, user_id, name, account_type, balance, currency_type
        FROM accounts
        WHERE user_id = %s
    """

    stmt.execute(query, (user_id,))
    accounts = stmt.fetchall()

    stmt.close()
    connection.close()

    return jsonify(accounts), 200
@app.route("/api/savings")
def get_savings():
    user_id = session["id"]
    connection = mysql.connector.connect(
        host = "db",
        port = "3306",
        database = "finance",
        user = "visitor",
        password = "12345")
    stmt = connection.cursor(dictionary=True)
    #   This SQL statement returns the amount of earnings ('earnings' column)
    # and expenses ('expenses' column) recieved, both belonging to a specific
    # user (by the expression 'A.user_id = %s').
    query = """
        select sum(case when transaction_type = 'Income' then T.amount else 0
        end) as earnings, sum(case when transaction_type = 'Expense' then
        T.amount else 0 end) as expenses from transactions as T left join
        accounts as A on T.account_id = A.id where A.user_id = %s;
        """
    stmt.execute(query, (user_id,))
    savings = stmt.fetchall()
    stmt.close()
    connection.close()
    return jsonify(savings), 200
@app.route("/api/bargraph", methods = ["POST"])
def BarGraph():
    user_id = session["id"]
    data = request.get_json()
    if data.get("newMonth") is not None:
        month = data.get("newMonth")
    else:
        month = data.get("month")
    if data.get("newYear") is not None:
        year = data.get("newYear")
    else:
        year = data.get("year")
    bar_switch = data.get("bar_switch")
    max_expense = data.get("max_expense")
    info_months = {}
    if not str(year).isdigit():
        return jsonify({"message": "invalid year"}), 401
    if not str(month).isdigit():
        return jsonify({"message": "invalid month"}), 401
    month = int(month)
    year = int(year)
    if month > 12 or month < 1:
        return jsonify({"message": "month out of range (1 - 12)"}), 401
    if year < 1000 or year > 9999:
        return jsonify({"message": "year out of range (1000 - 9999)"}), 401
    connection = mysql.connector.connect(
        host = "db",
        port = "3306",
        database = "finance",
        user = "visitor",
        password = "12345")
    stmt = connection.cursor(dictionary=True)
    query = ""
    if bar_switch:
        #   This SQL statement adds all the values under the 'transaction_type'
        # column with the value being 'Income' and subtracts the result from
        # the sum of each value under the same column but with the value being
        # 'Payment'. The subtracted result is then divided by a sum of all
        # values under the same column as the previous sums with a value being
        # 'Income'. The total is the savings rate known as 'Rate' and the
        # function 'monthname()' extracts the month's name from a concatenated
        # string, both results are returned from the database server. These
        # resultant values are relative to a specific user 'user_id' within a
        # certain month 'month' and year 'year'.
        query = """
            select ((sum(case when T.transaction_type = 'Income' then T.amount
            else 0 end) - sum(case when T.transaction_type = 'Expense' then
            T.amount else 0 end)) / sum(case when T.transaction_type = 'Income'
            then T.amount else 1 end)) as info, monthname(concat('2026-',%s,
            '-1')) as mon from transactions as T left join accounts as A on
            A.id = T.account_id where A.user_id = %s and
            month(T.transaction_date) = %s and year(T.transaction_date) = %s;
            """
    else:
        query = """
            select sum(T.amount) as info, monthname(concat('2026-', %s, '-1'))
            as mon from transactions as T left join accounts as A on
            A.id = T.account_id where A.user_id = %s and
            month(T.transaction_date) = %s and year(T.transaction_date) = %s
            and T.amount <= %s;
            """
    month = month - 4
    #   This for loop requests information about a user's savings rate on a
    # certain month and year. This loop only calculates 9 different rates,
    # 4 of them before the rate relative to the user specified month 'month',
    # and four after it. The savings rate with its associated month and year
    # are assigned into a dictionary type list called 'saving_rates'.
    for inc in range(1, 9 + 1):
        if month > 12:
            month = month - 12
            year = year + 1
        elif month < 1:
            month = month + 12
            year = year - 1
        if bar_switch:
            stmt.execute(query, (month, user_id, month, year))
        else:
            stmt.execute(query, (month, user_id, month, year, max_expense))
        info_month = stmt.fetchone()
        info_months["perc" + str(inc)] = info_month["info"]
        info_months["mon" + str(inc)] = info_month["mon"]
        info_months["year" + str(inc)] = year
        month = month + 1
    stmt.close()
    connection.close()
    return jsonify(info_months), 200

# Transactions tab

@app.route("/api/transactions", methods=["GET"])

def get_transactions():

    # Make sure user is logged in
    if "id" not in session:
        return jsonify({
            "message": "Not logged in"
        }), 401

    user_id = session["id"]

    # Optional account filter
    account_id = request.args.get("account_id")

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor(dictionary=True)

    if account_id:

        query = """
            SELECT
                t.id,
                t.account_id,
                t.transaction_type,
                t.amount,
                t.description,
                t.payee,
                t.transaction_date,
                t.check_number,
                t.created_date,
                t.category
            FROM transactions t
            JOIN accounts a
                ON t.account_id = a.id
            WHERE a.user_id = %s
              AND t.account_id = %s
            ORDER BY t.transaction_date DESC, t.id DESC
        """

        stmt.execute(query, (user_id, account_id))

    else:

        query = """
            SELECT
                t.id,
                t.account_id,
                t.transaction_type,
                t.amount,
                t.description,
                t.payee,
                t.transaction_date,
                t.check_number,
                t.created_date,
                t.category
            FROM transactions t
            JOIN accounts a
                ON t.account_id = a.id
            WHERE a.user_id = %s
            ORDER BY t.transaction_date DESC, t.id DESC
        """

        stmt.execute(query, (user_id,))

    transactions = stmt.fetchall()

    stmt.close()
    connection.close()

    return jsonify(transactions), 200


@app.route("/api/transactions", methods=["POST"])
def add_transaction():

    if "id" not in session:
        return jsonify({
            "message": "Not logged in"
        }), 401

    data = request.get_json()

    account_id = data.get("account_id")
    transaction_type = data.get("transaction_type")
    amount = data.get("amount")
    description = data.get("description")
    payee = data.get("payee")
    transaction_date = data.get("transaction_date")
    category = data.get("category")
    
    if not account_id:
        return jsonify({
            "message": "Account is required"
        }), 400

    if not transaction_type:
        return jsonify({
            "message": "Transaction type is required"
        }), 400

    if amount is None:
        return jsonify({
            "message": "Amount is required"
        }), 400

    if not transaction_date:
        return jsonify({
            "message": "Date is required"
        }), 400

    user_id = session["id"]

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor()

    try:

        # Make sure this account belongs to the
        # currently logged-in user.
        query = """
            SELECT id
            FROM accounts
            WHERE id = %s
            AND user_id = %s
        """

        stmt.execute(
            query,
            (account_id, user_id)
        )

        account = stmt.fetchone()

        if account is None:
            return jsonify({
                "message": "Account not found"
            }), 404

        # Insert transaction
        query = """
            INSERT INTO transactions
            (
                account_id,
                transaction_type,
                amount,
                description,
                payee,
                transaction_date,
                category
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """

        stmt.execute(
            query,
            (
                account_id,
                transaction_type,
                amount,
                description,
                payee,
                transaction_date,
                category
            )
        )

        connection.commit()

        return jsonify({
            "message": "Transaction added successfully"
        }), 201

    except Exception as error:

        connection.rollback()

        print("Transaction error:", error)

        return jsonify({
            "message": "Failed to add transaction"
        }), 500
    
    finally:

        stmt.close()
        connection.close()


@app.route("/api/transactions/<int:transaction_id>", methods=["DELETE"])
def delete_transaction(transaction_id):

    # Make sure user is logged in
    if "id" not in session:
        return jsonify({
            "message": "Not logged in"
        }), 401

    user_id = session["id"]

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor(dictionary=True)

    try:

        # Get transaction and verify account ownership
        query = """
            SELECT
                t.id,
                t.account_id,
                t.transaction_type,
                t.amount
            FROM transactions t
            JOIN accounts a
                ON t.account_id = a.id
            WHERE t.id = %s
              AND a.user_id = %s
            """

        stmt.execute(query, (transaction_id, user_id))

        transaction = stmt.fetchone()

        if transaction is None:
            return jsonify({
                "message": "Transaction not found"
            }), 404

        # Reverse the transaction's effect on the balance
        if transaction["transaction_type"] == "Income":

            query = """
                UPDATE accounts
                SET balance = balance - %s
                WHERE id = %s
                """

        else:

            query = """
                UPDATE accounts
                SET balance = balance + %s
                WHERE id = %s
                """

        stmt.execute(
            query,
            (
                transaction["amount"],
                transaction["account_id"]
            )
        )

        # Delete transaction
        query = """
            DELETE FROM transactions
            WHERE id = %s
            """

        stmt.execute(query, (transaction_id,))

        connection.commit()

        return jsonify({
            "message": "Transaction deleted"
        }), 200

    except Exception as error:

        connection.rollback()

        print("Delete transaction error:", error)

        return jsonify({
            "message": "Failed to delete transaction"
        }), 500

    finally:

        stmt.close()
        connection.close()

@app.route("/api/transactions/import", methods=["POST"])
def import_transactions():

    # Make sure user is logged in
    if "id" not in session:
        return jsonify({
            "message": "Not logged in"
        }), 401

    data = request.get_json()

    transactions = data.get("transactions")
    account_id = data.get("account_id")

    if not transactions:
        return jsonify({
            "message": "No transactions provided"
        }), 400

    if not account_id:
        return jsonify({
            "message": "Account is required"
        }), 400

    user_id = session["id"]

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor()

    try:

        # Make sure the account belongs to this user
        query = """
            SELECT id
            FROM accounts
            WHERE id = %s
            AND user_id = %s
            """

        stmt.execute(
            query,
            (account_id, user_id)
        )

        account = stmt.fetchone()

        if account is None:
            return jsonify({
                "message": "Account not found"
            }), 404

        # Insert all transactions
        query = """
            INSERT INTO transactions
            (
                account_id,
                transaction_type,
                amount,
                description,
                payee,
                transaction_date,
                check_number
            )
            VALUES
            ( %s, %s, %s, %s, %s, %s, %s)
            """

        inserted = 0

        for transaction in transactions:

            stmt.execute(
                query,
                (
                    account_id,
                    transaction.get("transaction_type"),
                    transaction.get("amount"),
                    transaction.get("description"),
                    transaction.get("payee"),
                    transaction.get("transaction_date"),
                    transaction.get("check_number")
                )
            )

            inserted += 1

        connection.commit()

        return jsonify({
            "message": "Transactions imported successfully",
            "inserted": inserted
        }), 201

    except Exception as error:

        connection.rollback()

        print("CSV import error:", error)

        return jsonify({
            "message": "Failed to import transactions"
        }), 500

    finally:

        stmt.close()
        connection.close()

# =========================================
# BUDGET ROUTES
# =========================================

@app.route("/api/budgets", methods=["GET"])
def get_budgets():

    if "id" not in session:
        return jsonify({"message": "Not logged in"}), 401

    user_id = session["id"]

    month = request.args.get("month")
    year = request.args.get("year")

    try:
        month = int(month)
        year = int(year)

        if month < 1 or month > 12:
            raise ValueError()

        if year < 1000 or year > 9999:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({"message": "Invalid month or year"}), 400

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor(dictionary=True)

    try:
        query = """
            SELECT
                b.id,
                b.category,
                b.budget_limit,
                b.budget_month,
                b.budget_year,

                COALESCE(SUM(t.amount), 0) AS spent

            FROM budgets b

            LEFT JOIN transactions t
                ON t.account_id IN (
                    SELECT id
                    FROM accounts
                    WHERE user_id = b.user_id
                )
                AND t.category = b.category
                AND t.transaction_type = 'Expense'
                AND MONTH(t.transaction_date) = b.budget_month
                AND YEAR(t.transaction_date) = b.budget_year

            WHERE b.user_id = %s
              AND b.budget_month = %s
              AND b.budget_year = %s

            GROUP BY b.id

            ORDER BY b.category
        """

        stmt.execute(query, (user_id, month, year))

        budgets = stmt.fetchall()

        return jsonify(budgets), 200

    except Exception as error:
        print("Budget retrieval error:", error)

        return jsonify({
            "message": "Failed to retrieve budgets"
        }), 500

    finally:
        stmt.close()
        connection.close()


@app.route("/api/budgets", methods=["POST"])
def save_budget():

    if "id" not in session:
        return jsonify({"message": "Not logged in"}), 401

    data = request.get_json() or {}

    category = data.get("category")
    budget_limit = data.get("budget_limit")
    month = data.get("budget_month")
    year = data.get("budget_year")

    if not isinstance(category, str) or not category.strip():
        return jsonify({"message": "Category is required"}), 400

    category = category.strip()

    if len(category) > 100:
        return jsonify({"message": "Category is too long"}), 400

    try:
        budget_limit = Decimal(str(budget_limit))
        month = int(month)
        year = int(year)

        if not budget_limit.is_finite() or budget_limit <= 0:
            raise ValueError()

        if budget_limit > Decimal("9999999999.99"):
            raise ValueError()

        if month < 1 or month > 12:
            raise ValueError()

        if year < 1000 or year > 9999:
            raise ValueError()

    except (ValueError, TypeError, InvalidOperation):
        return jsonify({
            "message": "Please provide a valid budget amount, month and year"
        }), 400

    user_id = session["id"]

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor()

    try:
        query = """
            INSERT INTO budgets
                (user_id, category, budget_limit, budget_month, budget_year)

            VALUES (%s, %s, %s, %s, %s)

            ON DUPLICATE KEY UPDATE
                budget_limit = VALUES(budget_limit)
        """

        stmt.execute(
            query,
            (
                user_id,
                category,
                budget_limit,
                month,
                year
            )
        )

        connection.commit()

        return jsonify({
            "message": "Budget saved successfully"
        }), 201

    except Exception as error:
        connection.rollback()

        print("Budget save error:", error)

        return jsonify({
            "message": "Failed to save budget"
        }), 500

    finally:
        stmt.close()
        connection.close()


@app.route("/api/budgets/<int:budget_id>", methods=["DELETE"])
def delete_budget(budget_id):

    if "id" not in session:
        return jsonify({"message": "Not logged in"}), 401

    connection = mysql.connector.connect(
        host="db",
        port="3306",
        database="finance",
        user="visitor",
        password="12345"
    )

    stmt = connection.cursor()

    try:
        query = """
            DELETE FROM budgets
            WHERE id = %s
            AND user_id = %s
        """

        stmt.execute(query, (budget_id, session["id"]))

        connection.commit()

        if stmt.rowcount == 0:
            return jsonify({
                "message": "Budget not found"
            }), 404

        return jsonify({
            "message": "Budget deleted successfully"
        }), 200

    except Exception as error:
        connection.rollback()

        print("Budget deletion error:", error)

        return jsonify({
            "message": "Failed to delete budget"
        }), 500

    finally:
        stmt.close()
        connection.close()



if __name__ == "__main__":
    app.run(debug=True, 
            host="0.0.0.0",
            port=5000)