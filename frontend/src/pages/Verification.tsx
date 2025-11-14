import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface LocationState {
  tempToken: string;
}

export default function Verification() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const tempToken = state?.tempToken;

  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes countdown

  // Countdown timer effect
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setMessage("");

  if (!tempToken) {
    setMessage("No temporary token found. Please login again.");
    setIsError(true);
    return;
  }

  try {
    const backendurl = process.env.REACT_APP_BACKEND_URL;
    const response = await fetch(`${backendurl}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code, temp_token: tempToken }),
    });

    const data = await response.json();

    if (response.ok && data.verified) {
      setMessage(data.message || "Verification successful");
      setIsError(false);
      navigate("/dashboard");
    } else {
      setMessage(data.error || "Verification failed");
      setIsError(true);
    }
  } catch (error) {
    setMessage("Failed to connect to server");
    setIsError(true);
  }
};


  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <header className="flex flex-col items-center space-y-6 bg-gray-800 p-10 rounded-2xl shadow-lg">
        <h1 className="text-2xl font-semibold">Enter Verification Code</h1>
        <p className="text-gray-400">
          A 6-digit code was sent to your email. Expires in {formatTime(timer)}
        </p>

        <form
          onSubmit={handleVerify}
          className="flex flex-col space-y-4 w-72 text-left"
        >
          <label className="flex flex-col">
            Code:
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="text-black rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </label>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg py-2 transition"
          >
            Verify
          </button>
        </form>

        {message && (
          <p className={`mt-4 text-sm ${isError ? "text-red-400" : "text-green-400"}`}>
            {message}
          </p>
        )}
      </header>
    </div>
  );
}
export {};