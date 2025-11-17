// Assisted with claude code
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../logo.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    try {
      console.log("Wat");
      const backendurl = process.env.REACT_APP_BACKEND_URL
      const response = await fetch(`${backendurl}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.requires_verification) {
        // Redirect to Verification page and pass temp_token
        navigate("/verify", { state: { tempToken: data.temp_token } });
        } else {
        setMessage("✅ " + data.message);
        setIsError(false);
        setTimeout(() => navigate("/dashboard"), 1000);
        }
      } else {
        setMessage("❌ " + data.error);
        setIsError(true);
      }
    } catch (error) {
      setMessage("❌ Failed to connect to server");
      setIsError(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <header className="flex flex-col items-center space-y-6 bg-gray-800 p-10 rounded-2xl shadow-lg">
        <img src={logo} className="w-96 h-42 animate-spin-slow" alt="logo" />

        <h1 className="text-2xl font-semibold">Login</h1>

        <form
          onSubmit={handleLogin}
          className="flex flex-col space-y-4 w-72 text-left"
        >
          <label className="flex flex-col">
            Email:
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="netid@illinois.edu"
              className="text-black rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </label>

          <label className="flex flex-col">
            Password:
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-black rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </label>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg py-2 transition"
          >
            Login
          </button>
        </form>

        {message && (
          <p
            className={`mt-4 text-sm ${
              isError ? "text-red-400" : "text-green-400"
            }`}
          >
            {message}
          </p>
        )}

        <p className="text-sm text-gray-400">
          Don't have an account?{" "}
          <Link to="/signup" className="text-indigo-400 hover:text-indigo-300">
            Sign up here
          </Link>
        </p>
      </header>
    </div>
  );
}

export default Login;

