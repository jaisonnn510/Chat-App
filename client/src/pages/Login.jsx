import { useState } from "react";
import api from "../api";
import { setAuth } from "../auth";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const { data } = await api.post(path, payload);
      setAuth(data.token, data.user);
      location.href = "/";
    } catch (error) {
      console.error("Authentication error:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00A884] via-[#00B894] to-[#00C9A7] flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Main Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-[#00A884] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-4xl text-white">💬</span>
          </div>
          <h1 className="text-3xl font-bold text-[#111B21] mb-2">
            {mode === "login" ? "Welcome Back" : "Join textjsn"}
          </h1>
          <p className="text-[#8696A0] text-sm">
            {mode === "login" 
              ? "Sign in to continue chatting" 
              : "Create your account to get started"
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#111B21]">Full Name</label>
              <input 
                className="w-full px-4 py-3 border border-[#E9EDEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A884] focus:border-transparent transition-all duration-200 bg-[#F8F9FA] text-[#111B21] placeholder-[#8696A0]" 
                placeholder="Enter your full name" 
                value={name} 
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#111B21]">Email Address</label>
            <input 
              className="w-full px-4 py-3 border border-[#E9EDEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A884] focus:border-transparent transition-all duration-200 bg-[#F8F9FA] text-[#111B21] placeholder-[#8696A0]" 
              type="email"
              placeholder="Enter your email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#111B21]">Password</label>
            <input 
              className="w-full px-4 py-3 border border-[#E9EDEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A884] focus:border-transparent transition-all duration-200 bg-[#F8F9FA] text-[#111B21] placeholder-[#8696A0]" 
              type="password" 
              placeholder="Enter your password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Submit Button */}
          <button 
            className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200 ${
              isLoading 
                ? 'bg-[#8696A0] cursor-not-allowed' 
                : 'bg-[#00A884] hover:bg-[#00B894] active:bg-[#00C9A7] hover:shadow-lg hover:transform hover:-translate-y-0.5'
            }`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </div>
            ) : (
              mode === "login" ? "Sign In" : "Create Account"
            )}
          </button>

          {/* Mode Toggle */}
          <div className="text-center pt-4">
            <button 
              type="button" 
              className="text-[#00A884] hover:text-[#00B894] text-sm font-medium transition-colors duration-200 underline" 
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center mt-8 pt-6 border-t border-[#E9EDEF]">
          <p className="text-xs text-[#8696A0]">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}