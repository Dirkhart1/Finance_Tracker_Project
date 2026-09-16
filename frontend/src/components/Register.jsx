import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'

import "./style/login.css";

function Register() {
    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.target);
        const email = formData.get("email");
        const password = formData.get("password");

        console.log("Email:", email);
        console.log("Password:", password);

        // Add your login API request here
    };

    const navigate = useNavigate()

    const handleSignIn = (event) => {
        event.preventDefault()

        navigate('/Login')
    }


    return (
        <div className="login_page">
            <div className="login_container">
                <form
                    action="/login"
                    id="loginForm"
                    className="login_form"
                    onSubmit={handleSubmit}
                >
                    <header>Create Account</header>

                    <p className="login_header">Email</p>

                    <input
                        type="text"
                        id="email"
                        className="login_parameters"
                        placeholder="john@example.com"
                        name="email"
                        required
                    />

                    <p className="login_header">Password</p>

                    <input
                        type="password"
                        id="password"
                        className="login_parameters"
                        placeholder="Password"
                        name="password"
                        required
                    />

                    <button
                        type="submit"
                        id="submit"
                        className="login_parameters login_button"
                    >
                        Sign Up
                    </button>

                    <p className="login_subtext">
                        I already have a account.{' '}
                        <Link to="/" className="register_link">
                            Sign In
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;