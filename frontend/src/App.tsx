import React, { useState } from "react";
import logo from "./logo.png";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (username === "admin" && password === "password") {
      setMessage("✅ Login successful!");
    } else {
      setMessage("❌ Invalid username or password. Try Again!");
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
            Username:
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
              message.includes("✅") ? "text-green-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}
      </header>
    </div>
  );
}

export default App;
