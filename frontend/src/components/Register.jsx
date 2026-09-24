import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './style/login.css';

function Register() {

    const [user, setUser] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();

     const API_URL = `http://${window.location.hostname}:5000`;

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user,
                    password
                })
            });

            const data = await res.json();

            if (res.ok) {

                // Sign Up successful
                navigate("/");
                alert(data.message || "Account created");


            } else {

                // Sign Up failed
                alert(data.message || "Sign Up Error");

            }

        } catch (error) {
            console.error("Login error:", error);
            alert("Could not connect to server");
        }
    };


    return (

        <div className="login_page">
            <form
                onSubmit={handleSignUp}
                id="loginForm"
                className="login_form"
            >
                <header className="header">Sign Up</header>

                <p className="login_header">Username</p>

                <input
                    type="text"
                    id="user"
                    className="login_parameters"
                    placeholder="john@example.com"
                    name="user"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    required
                />

                <p className="login_header">Password</p>

                <input
                    type="password"
                    id="password"
                    className="login_parameters"
                    placeholder="Password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    id="submit"
                    className="login_parameters login_button"
                >
                    Login
                </button>

                <p className="login_subtext">
                    Already have a account? {" "}
                    <Link to="/" className="register_link">
                        Sign In
                    </Link>
                </p>
            </form>
        </div>
    );
}


export default Register;