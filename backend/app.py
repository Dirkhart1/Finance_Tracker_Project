from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector


app = Flask(__name__)
CORS(app)

@app.route("/login", methods=["POST"])

def login():
    data = request.get_json()

    user = data.get("user")
    password = data.get("password")

    #   The member function 'connect()' tries to connect to a mysql database
    #   server hosted on your machine (localhost). Furthermore, it logs in with
    #   provided credentials and it is directed to a database called 'test'.
    connection = mysql.connector.connect(
        host = "localhost",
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
        SELECT u.username, u.password
        FROM users AS u
        WHERE u.username = %s AND u.password = %s
        """

    #   The member function 'execute()' provides an sql statement
    #   to the database server and mysql executes it.
    stmt.execute(query, (user, password))

    #   The member function 'fetchone()' fetches one row from the
    #    results outputed from the execution of the previously sent sql statement.
    row = stmt.fetchone()

    #   Close stmt's connection to the sql server.
    stmt.close()
    #   Sign out or close the connection to the sql server.

    connection.close()
    if user == row[0] and password == row[1]:
        return jsonify({
            "message": "Login successful"
        }), 200
    return jsonify({
        "message": "Invalid email or password"
    }), 401

@app.route("/register", methods=["POST"])

def register():
    data = request.get_json()

    user = data.get("user")
    password = data.get("password")

    connection = mysql.connector.connect(
        host = "localhost",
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
    connection.commit()


    stmt.close()
    connection.close()

    return jsonify({
            "message": "User Created"
        }), 200



if __name__ == "__main__":
    app.run(debug=True, port=5000)