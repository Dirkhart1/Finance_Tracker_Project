from flask import Flask, request, jsonify
from flask_cors import CORS


app = Flask(__name__)
CORS(app)

@app.route("/login", methods=["POST"])

def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    # This is a test to see if login works
    if email == "admin" and password == "password":
        return jsonify({
            "message": "Login successful"
        }), 200

    return jsonify({
        "message": "Invalid email or password"
    }), 401

if __name__ == "__main__":
    app.run(debug=True, port=5000)