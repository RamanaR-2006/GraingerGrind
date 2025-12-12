import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../logo.png";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (!email.endsWith("@illinois.edu")) {
      setMessage("❌ Email must be an @illinois.edu address");
      setIsError(true);
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      setIsError(true);
      return;
    }

    if (password.length < 6) {
      setMessage(" Password must be at least 6 characters long");
      setIsError(true);
      return;
    }

    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      
      const response = await fetch(`${backendUrl}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ " + data.message);
        setIsError(false);
        setTimeout(() => navigate("/dashboard"), 1000);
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
    <div className="min-h-screen flex items-center justify-center text-white relative overflow-hidden bg-black">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes drift1 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(100px, -100px) scale(1.1); }
          66% { transform: translate(-50px, 50px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes drift2 {
          0% { transform: translate(0px, 0px) scale(1) rotate(0deg); }
          33% { transform: translate(-80px, 80px) scale(1.2) rotate(120deg); }
          66% { transform: translate(60px, -60px) scale(0.8) rotate(240deg); }
          100% { transform: translate(0px, 0px) scale(1) rotate(360deg); }
        }
        @keyframes drift3 {
          0% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(50px, 100px) scale(1.15); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes grid {
          0% { transform: perspective(500px) rotateX(60deg) translateY(0); }
          100% { transform: perspective(500px) rotateX(60deg) translateY(50px); }
        }
        .animate-slideUp {
          animation: slideUp 0.8s ease-out;
        }
        .input-glow:focus {
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.4), 0 0 20px rgba(168, 85, 247, 0.3);
        }
      `}</style>

      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900">
        <div className="absolute inset-0 bg-gradient-to-tr from-pink-900/30 via-transparent to-blue-900/30" />
      </div>

      {/* Animated grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(139, 92, 246, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.3) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          animation: 'grid 20s linear infinite'
        }} />
      </div>

      {/* Large animated blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[600px] h-[600px] bg-purple-500 rounded-full mix-blend-screen opacity-20 top-[-200px] left-[-200px] filter blur-[100px] animate-[drift1_25s_ease-in-out_infinite]" />
        <div className="absolute w-[700px] h-[700px] bg-pink-500 rounded-full mix-blend-screen opacity-20 bottom-[-300px] right-[-250px] filter blur-[120px] animate-[drift2_30s_ease-in-out_infinite]" />
        <div className="absolute w-[500px] h-[500px] bg-indigo-500 rounded-full mix-blend-screen opacity-25 top-1/3 left-1/2 filter blur-[80px] animate-[drift3_28s_ease-in-out_infinite]" />
        <div className="absolute w-[400px] h-[400px] bg-violet-500 rounded-full mix-blend-screen opacity-15 bottom-1/4 left-1/4 filter blur-[90px] animate-[pulse_8s_ease-in-out_infinite]" />
      </div>

      {/* Floating particles */}
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full opacity-40"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${5 + Math.random() * 10}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}

      {/* Geometric shapes */}
      {[...Array(8)].map((_, i) => (
        <div
          key={`shape-${i}`}
          className="absolute border border-purple-400/20 rounded-lg"
          style={{
            width: `${50 + Math.random() * 100}px`,
            height: `${50 + Math.random() * 100}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `rotate ${20 + Math.random() * 20}s linear infinite`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-6 animate-slideUp">
        <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_0_rgba(139,92,246,0.37)] border border-white/20 overflow-hidden group">
          {/* Shimmer effect on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 3s infinite'
            }} />
          </div>

          <div className="relative p-10">
            {/* Logo and header */}
            <div className="flex flex-col items-center space-y-5 mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full filter blur-xl opacity-50 animate-pulse" />
                <img 
                  src={logo} 
                  className="relative w-64 h-auto drop-shadow-2xl hover:scale-110 transition-transform duration-500" 
                  alt="logo" 
                />
              </div>
              
              <div className="text-center space-y-2">
                <h1 className="text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent drop-shadow-lg">
                  Create Account
                </h1>
                <p className="text-gray-300 text-base font-medium">Find your perfect study partner ✨</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSignup} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-200 tracking-wide">
                  University Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="netid@illinois.edu"
                    className="relative w-full bg-black/40 text-white rounded-xl border-2 border-gray-700/50 px-5 py-4 focus:outline-none focus:border-purple-500 transition-all duration-300 placeholder-gray-500 shadow-inner backdrop-blur-sm input-glow hover:border-gray-600"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-200 tracking-wide">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="relative w-full bg-black/40 text-white rounded-xl border-2 border-gray-700/50 px-5 py-4 focus:outline-none focus:border-purple-500 transition-all duration-300 placeholder-gray-500 shadow-inner backdrop-blur-sm input-glow hover:border-gray-600"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-200 tracking-wide">
                  Confirm Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="relative w-full bg-black/40 text-white rounded-xl border-2 border-gray-700/50 px-5 py-4 focus:outline-none focus:border-purple-500 transition-all duration-300 placeholder-gray-500 shadow-inner backdrop-blur-sm input-glow hover:border-gray-600"
                    required
                  />
                </div>
              </div>

              {message && (
                <div
                  className={`relative p-4 rounded-xl text-sm font-semibold backdrop-blur-sm animate-slideUp ${
                    isError 
                      ? "bg-red-500/20 text-red-300 border-2 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]" 
                      : "bg-green-500/20 text-green-300 border-2 border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                  }`}
                >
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
                  Sign Up
                </span>
              </button>
            </form>

            {/* Footer */}
            <p className="mt-8 text-center text-gray-300 text-sm">
              Already have an account?{" "}
              <Link 
                to="/login" 
                className="text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text font-bold hover:from-purple-300 hover:to-pink-300 transition-all duration-300"
              >
                Login here
              </Link>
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

export default Signup;