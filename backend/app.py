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
        end) as earnings, sum(case when transaction_type = 'Payment' then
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
    saving_rates = {}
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
    #   This SQL statement adds all the values under the 'transaction_type'
    # column with the value being 'Income' and subtracts the result from
    # the sum of each value under the same column but with the value being
    # 'Payment'. The subtracted result is then divided by a sum of all
    # values under the same column as the previous sums with a value being
    # 'Income'. The total is the savings rate known as 'Rate' and the function
    # 'monthname()' extracts the month's name from a concatenated string, both
    # results are returned from the database server. These resultant values are
    # relative to a specific user 'user_id' within a certain month 'month'
    # and year 'year'.
    query = """
        select ((sum(case when T.transaction_type = 'Income' then T.amount
        else 0 end) - sum(case when T.transaction_type = 'Payment' then
        T.amount else 0 end)) / sum(case when T.transaction_type = 'Income'
        then T.amount else 1 end)) as Rate, monthname(concat('2026-',%s, '-1'))
        as mon from transactions as T left join accounts as A on A.id =
        T.account_id where A.user_id = %s and month(T.created_date) = %s
        and year(T.created_date) = %s;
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
        stmt.execute(query, (month, user_id, month, year))
        saving_rate = stmt.fetchone()
        saving_rates["perc" + str(inc)] = saving_rate["Rate"]
        saving_rates["mon" + str(inc)] = saving_rate["mon"]
        saving_rates["year" + str(inc)] = year
        month = month + 1
    stmt.close()
    connection.close()
    return jsonify(saving_rates), 200
if __name__ == "__main__":
    app.run(debug=True, 
            host="0.0.0.0",
            port=5000)