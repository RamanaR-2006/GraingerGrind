// Assisted with claude code
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../logo.png";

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

  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      dx: 20 + Math.random() * 20,
      dy: 10 + Math.random() * 10,
      duration: 20 + Math.random() * 15,
    }));
  }, []);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setMessage("");
  setIsError(false);

  if (!tempToken) {
    console.warn("No temporary token found");
    setMessage("No temporary token found. Please login again.");
    setIsError(true);
    return;
  }

  console.log("Submitting verification code:", code, "with tempToken:", tempToken);

  try {
    const backendurl = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";
    const response = await fetch(`${backendurl}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code, temp_token: tempToken }),
    });

    console.log("Raw response status:", response.status, response.statusText);

    const data = await response.json().catch(() => ({}));
    console.log("Verification response JSON:", data);

    if (response.ok) {
      if (data.verified) {
        console.log("Verification successful, redirecting to dashboard...");
        setMessage(data.message || "Verification successful");
        setIsError(false);
        setTimeout(() => navigate("/dashboard"), 500);
      } else {
        console.warn("Verification failed:", data.error);
        setMessage(data.error || "Verification failed");
        setIsError(true);
      }
    } else {
      console.error("Verification request failed with status:", response.status);
      setMessage(data.error || "Verification failed");
      setIsError(true);
    }
  } catch (error) {
    console.error("Verification request threw an error:", error);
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
    <div className="min-h-screen flex items-center justify-center text-white relative overflow-hidden bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900">
      <style>{`
        @keyframes slideUp {from{opacity:0; transform:translateY(30px);} to{opacity:1; transform:translateY(0);}}
        @keyframes shimmer {0% { background-position: -1000px 0; } 100% { background-position: 1000px 0; }}
        .animate-slideUp {animation: slideUp 0.8s ease-out;}
        .input-glow:focus {box-shadow: 0 0 0 3px rgba(168,85,247,0.4),0 0 20px rgba(168,85,247,0.3);}
      `}</style>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full opacity-40"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            animation: `drift-${i} ${p.duration}s ease-in-out infinite alternate`,
          }}
        >
          <style>{`
            @keyframes drift-${i} {
              0% { transform: translate(0px, 0px); }
              50% { transform: translate(${p.dx}px, ${p.dy}px); }
              100% { transform: translate(-${p.dx}px, -${p.dy}px); }
            }
          `}</style>
        </div>
      ))}

      {/* Large blurred background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[600px] h-[600px] bg-purple-500 rounded-full mix-blend-screen opacity-20 top-[-200px] left-[-200px] filter blur-[100px] animate-[drift1_25s_ease-in-out_infinite]" />
        <div className="absolute w-[700px] h-[700px] bg-pink-500 rounded-full mix-blend-screen opacity-20 bottom-[-300px] right-[-250px] filter blur-[120px] animate-[drift2_30s_ease-in-out_infinite]" />
        <div className="absolute w-[500px] h-[500px] bg-indigo-500 rounded-full mix-blend-screen opacity-25 top-1/3 left-1/2 filter blur-[80px] animate-[drift3_28s_ease-in-out_infinite]" />
        <div className="absolute w-[400px] h-[400px] bg-violet-500 rounded-full mix-blend-screen opacity-15 bottom-1/4 left-1/4 filter blur-[90px] animate-[pulse_8s_ease-in-out_infinite]" />
      </div>

      {/* Verification Card */}
      <div className="relative z-10 w-full max-w-md px-6 animate-slideUp">
        <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_0_rgba(139,92,246,0.37)] border border-white/20 overflow-hidden group">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 3s infinite'
            }} />
          </div>

          <div className="relative p-10">
            {/* Logo & Header */}
            <div className="flex flex-col items-center space-y-5 mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full filter blur-xl opacity-50 animate-pulse" />
                <img src={logo} className="relative w-64 h-auto drop-shadow-2xl hover:scale-110 transition-transform duration-500" alt="logo" />
              </div>
              <div className="text-center space-y-2">
                <h1 className="text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent drop-shadow-lg">
                  Verification
                </h1>
                <p className="text-gray-300 text-base font-medium">
                  Enter the 6-digit code sent to your email. Expires in {formatTime(timer)}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleVerify} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-200 tracking-wide">Verification Code</label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="relative w-full bg-black/40 text-white rounded-xl border-2 border-gray-700/50 px-5 py-4 focus:outline-none focus:border-purple-500 transition-all duration-300 placeholder-gray-500 shadow-inner backdrop-blur-sm input-glow hover:border-gray-600"
                    required
                  />
                </div>
              </div>

              {message && (
                <div className={`relative p-4 rounded-xl text-sm font-semibold backdrop-blur-sm animate-slideUp ${
                  isError 
                    ? "bg-red-500/20 text-red-300 border-2 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]" 
                    : "bg-green-500/20 text-green-300 border-2 border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                }`}>
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="relative w-full group overflow-hidden rounded-xl py-4 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 transition-transform duration-300 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <div className="absolute inset-0" style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite'
                  }} />
                </div>
                <span className="relative text-white font-bold text-lg tracking-wide drop-shadow-lg">
                  Verify
                </span>
              </button>
            </form>

            <p className="mt-8 text-center text-gray-300 text-sm">
              <span className="font-medium">Back to </span>
              <a 
                className="text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text font-bold hover:from-purple-300 hover:to-pink-300 cursor-pointer"
                onClick={() => navigate("/login")}
              >
                Login
              </a>
            </p>
          </div>
        </div>

        <p className="text-center text-gray-400/60 text-xs mt-8 font-medium tracking-wider">
          © 2025 GraingerGrind. All rights reserved.
        </p>
      </div>
    </div>
  );
}
