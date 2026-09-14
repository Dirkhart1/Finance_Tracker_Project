import { useNavigate } from 'react-router-dom'
import './login.css'

function Login() {
  
  const navigate = useNavigate()

  const handleLogin = (event) => {
    event.preventDefault()

    navigate('/Dashboard')
  }

  return (

    <div className="login_page">
      <form onSubmit={handleLogin} id="loginForm" className="login_form">

        <header className="header">Sign In</header>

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
          Login
        </button>

        <p className="login_subtext">
          Don't have an account?{' '}
          <a href="/register" className="register_link">
            Register
          </a>
        </p>

        <p id="message" className="message"></p>

      </form>
    </div>
  )
}

export default Login
