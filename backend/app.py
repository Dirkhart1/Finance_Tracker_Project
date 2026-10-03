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
if __name__ == "__main__":
    app.run(debug=True, 
            host="0.0.0.0",
            port=5000)