from flask import Flask, request, jsonify, session
from flask_cors import CORS
import mysql.connector
import secrets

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

if __name__ == "__main__":
    app.run(debug=True, 
            host="0.0.0.0",
            port=5000)

# Transaction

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
                t.created_at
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
                t.created_at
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
                transaction_date
            )
            VALUES
            (
                %s, %s, %s, %s, %s, %s )
            """

        stmt.execute(
            query,
            (
                account_id,
                transaction_type,
                amount,
                description,
                payee,
                transaction_date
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

@app.route("/api/overview", methods=["GET"])
def get_dashboard():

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

        query = """
            SELECT

                COALESCE(
                    SUM(
                        CASE
                            WHEN t.transaction_type = 'Income'
                            THEN t.amount
                            ELSE 0
                        END
                    ),
                    0
                ) AS total_income,

                COALESCE(
                    SUM(
                        CASE
                            WHEN t.transaction_type = 'Expense'
                            THEN t.amount
                            ELSE 0
                        END
                    ),
                    0
                ) AS total_expenses

            FROM transactions t

            JOIN accounts a
                ON t.account_id = a.id

            WHERE a.user_id = %s
        """

        stmt.execute(query, (user_id,))

        result = stmt.fetchone()

        total_income = float(result["total_income"])
        total_expenses = float(result["total_expenses"])

        return jsonify({
            "total_income": total_income,
            "total_expenses": total_expenses,
            "net_savings": total_income - total_expenses
        }), 200

    except Exception as error:

        print("Dashboard error:", error)

        return jsonify({
            "message": "Failed to load dashboard"
        }), 500

    finally:

        stmt.close()
        connection.close()
