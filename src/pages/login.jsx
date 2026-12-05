import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { mockUsers } from "../data/mockUser";
import "./login.css";
import { useAuth } from "../context/useAuth";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const user = mockUsers.find(
      (user) =>
        user.username === username &&
        user.password === password
    );

    if (user) {
        login(user);
        navigate("/dashboard");
    } else {
        setError("Invalid username or password.");
    }
  };

  return (
    <div className="login-page">
        <div className="login-card">
            <div className="login-brand">
            <div className="login-logo">P</div>
            <h1>Padmnet</h1>
            <p>Sign in to your business workspace</p>
            </div>

            <form className="login-form" onSubmit={handleLogin}>
            <div className="login-field">
                <label htmlFor="username">Username</label>
                <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                }}
                required
                />
            </div>

            <div className="login-field">
                <label htmlFor="password">Password</label>
                <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                }}
                required
                />
            </div>

            {error && <p className="login-error">{error}</p>}

            <button className="login-button" type="submit">
                Sign In →
            </button>
            </form>

            <p className="login-footer">
            © 2026 Padmnet. Business management made simple.
            </p>
        </div>
        </div>
  );
}

export default Login;