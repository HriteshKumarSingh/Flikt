import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from '@react-oauth/google'; 
import image_01 from "../../../assets/images/authentication/image_01.png";
import logo_01 from "../../../assets/images/logo/logo_01.png";
import { loginUser } from "../models/Authentication.Models";
import storageHelper from "../../../utility/storageHelper";
import Dialog from "../../../components/Dialog";
import AuthContext from "../../../context/Auth.Context";
import { encryptPath } from "../../../utility/routeHelper"; 

function Login() {
  const { user, setUser } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState("");
  const [dialogStatus, setDialogStatus] = useState("P");
  const [dialogTitle, setDialogTitle] = useState("");
  const navigate = useNavigate();

  const validateForm = () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      setDialogTitle("Invalid Email");
      setDialogContent("Please enter a valid Gmail address (name@gmail.com)");
      setDialogStatus("F");
      setDialogOpen(true);
      return false;
    }

    if (password.length < 8) {
      setDialogTitle("Invalid Password");
      setDialogContent("Password must be at least 8 characters long");
      setDialogStatus("F");
      setDialogOpen(true);
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await loginUser(email, password);

      if (response.code === 200) {
        setUser(response.res);
        await storageHelper.write("user", response.res);
        // Navigating to encrypted dashboard path
        navigate(`/flikt/${encryptPath("dashboard")}`);
      } else {
        setDialogTitle("Login Failed");
        setDialogContent(response.message || "Login failed. Please try again.");
        setDialogStatus("F");
        setDialogOpen(true);
      }
    } catch (error) {
      setDialogTitle("Error");
      setDialogContent("An error occurred during login. Please try again.");
      setDialogStatus("F");
      setDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const data = await res.json();
        
        const response = await loginUser(data.email, `GOOGLE_AUTH_${data.sub}`);

        if (response.code === 200) {
          setUser(response.res);
          await storageHelper.write("user", response.res);
          // Navigating to encrypted dashboard path
          navigate(`/flikt/${encryptPath("dashboard")}`);
        } else {
          setDialogTitle("Google Login Failed");
          setDialogContent(response.message || "Account not found. Please sign up first.");
          setDialogStatus("F");
          setDialogOpen(true);
        }
      } catch (err) {
        setDialogTitle("Google Error");
        setDialogContent("Failed to connect to Google.");
        setDialogStatus("F");
        setDialogOpen(true);
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setDialogTitle("Login Failed");
      setDialogContent("Google Authentication was unsuccessful.");
      setDialogStatus("F");
      setDialogOpen(true);
    }
  });

  return (
    <>
      <div className="flex h-screen w-full bg-white font-sans overflow-hidden">
        <div className="w-full md:w-1/2 flex flex-col relative bg-white overflow-y-auto custom-scrollbar">
          <div className="p-6 md:absolute md:top-8 md:left-8 lg:left-16 w-full md:w-auto flex justify-start">
            <img
              src={logo_01}
              alt="Logo"
              className="h-8 md:h-10 w-auto object-contain"
            />
          </div>

          <div className="flex-1 flex items-center justify-center px-6 sm:px-12 md:px-16 lg:px-24 xl:px-32 py-8">
            <div className="w-full max-md">
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-2">
                  Login
                </h1>
                <p className="text-gray-500 text-sm">
                  Login to access your account
                </p>
              </div>

              <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="relative">
                  <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-gray-600 z-10">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm md:text-base"
                  />
                </div>

                <div className="relative">
                  <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-gray-600 z-10">
                    Password
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm md:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg md:text-xl"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white font-medium py-3 rounded-md hover:bg-indigo-700 transition duration-200 shadow-lg disabled:opacity-50 text-sm md:text-base"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>

                <p className="text-center text-sm text-gray-600">
                  Don't have an account?{" "}
                  <Link
                    to={`/flikt/${encryptPath("signup")}`}
                    className="text-red-400 font-medium hover:underline"
                  >
                    Sign up
                  </Link>
                </p>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-400">
                      Or login with
                    </span>
                  </div>
                </div>

                <div className="w-full">
                  <button
                    type="button"
                    onClick={() => googleLogin()}
                    className="w-full flex justify-center items-center gap-2 py-3 border border-blue-200 rounded-md hover:bg-gray-50 transition duration-200"
                  >
                    <FcGoogle className="text-xl md:text-2xl" />
                    <span className="text-gray-700 font-medium text-xs md:text-sm">
                      Sign in with Google
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="hidden md:flex md:w-1/2 items-center justify-center p-6 lg:p-12 bg-white">
          <div className="rounded-[30px] lg:rounded-[40px] w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-[#f3f4f9]">
            <img
              src={image_01}
              alt="Security illustration"
              className="max-w-[85%] lg:max-w-[80%] h-auto object-contain z-10"
            />
          </div>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={dialogTitle}
        content={dialogContent}
        confirmText="OK"
        onConfirm={() => setDialogOpen(false)}
        status={dialogStatus}
      />
    </>
  );
}

export default Login;