from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector


app = Flask(__name__)
CORS(app)

@app.route("/login", methods=["POST"])

def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    #   The member function 'connect()' tries to connect to a mysql database
    # server hosted on your machine (localhost). Furthermore, it logs in with
    # provided credentials and it is directed to a database called 'test'.
    connection = mysql.connector.connect(host = "localhost", port = "3307", 
    database = "test", user = "visitor", password = "12345")
    if not connection:
        return jsonify({
            "message": "Server encountered an error"
        }), 401
    #   Create an object called 'stmt' that has member functions that help
    # it to interact with the database.
    stmt = connection.cursor()
    query = ("select u.username, u.password from users as u where " 
    "u.username = 'admin' and u.password = 'password'")
    #   The member function 'execute()' provides an sql statement
    # to the database server and mysql executes it.
    stmt.execute(query)
    #   The member function 'fetchone()' fetches one row from the
    # results outputed from the execution of the previously sent sql statement.
    row = stmt.fetchone()
    #   Close stmt's connection to the sql server.
    stmt.close()
    #   Sign out or close the connection to the sql server.
    connection.close()
    if email == row[0] and password == row[1]:
        return jsonify({
            "message": "Login successful"
        }), 200
    return jsonify({
        "message": "Invalid email or password"
    }), 401

if __name__ == "__main__":
    app.run(debug=True, port=5000)