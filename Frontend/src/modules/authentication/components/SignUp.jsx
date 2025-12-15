import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from '@react-oauth/google';
import image_01 from "../../../assets/images/authentication/image_01.png";
import logo_01 from "../../../assets/images/logo/logo_01.png";
import { registerUser } from "../models/Authentication.Models";
import Dialog from "../../../components/Dialog";
import { encryptPath } from "../../../utility/routeHelper"; 

function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState("");
  const [dialogStatus, setDialogStatus] = useState("P");
  const [dialogTitle, setDialogTitle] = useState("");
  const navigate = useNavigate();

  const validateForm = () => {
    if (!fullName.trim()) {
      setDialogTitle("Invalid Full Name");
      setDialogContent("Please enter your full name");
      setDialogStatus("F");
      return false;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      setDialogTitle("Invalid Email");
      setDialogContent("Please enter a valid Gmail address (name@gmail.com)");
      setDialogStatus("F");
      return false;
    }

    if (!coverImage) {
      setDialogTitle("Cover Image Required");
      setDialogContent("Please upload a cover image");
      setDialogStatus("F");
      return false;
    }

    if (password.length < 8) {
      setDialogTitle("Invalid Password");
      setDialogContent("Password must be at least 8 characters long");
      setDialogStatus("F");
      return false;
    }

    if (password !== confirmPassword) {
      setDialogTitle("Password Mismatch");
      setDialogContent("Password and Confirm Password do not match");
      setDialogStatus("F");
      return false;
    }

    return true;
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      setDialogOpen(true);
      return;
    }

    setLoading(true);
    try {
      const coverImageBase64 = await convertToBase64(coverImage);
      const response = await registerUser(fullName, email, password, coverImageBase64);
      
      if (response.code === 201) {
        setDialogTitle("Success");
        setDialogContent(response.message);
        setDialogStatus("S");
        setDialogOpen(true);
      } else {
        setDialogTitle("Registration Failed");
        setDialogContent(response.message || "Registration failed. Please try again.");
        setDialogStatus("F");
        setDialogOpen(true);
      }
    } catch (error) {
      setDialogTitle("Error");
      setDialogContent("An error occurred during registration. Please try again.");
      setDialogStatus("F");
      setDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    if (dialogStatus === "S") {
      // Navigating to encrypted login path
      navigate(`/flikt/${encryptPath("login")}`);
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
        
        const response = await registerUser(
            data.name, 
            data.email, 
            `GOOGLE_AUTH_${data.sub}`, 
            data.picture 
        );

        if (response.code === 201 || response.code === 200) {
            setDialogTitle("Success");
            setDialogContent(`Welcome ${data.name}! You have signed up with Google.`);
            setDialogStatus("S");
            setDialogOpen(true);
        } else {
            setDialogTitle("Registration Failed");
            setDialogContent(response.message || "Could not save Google account to database.");
            setDialogStatus("F");
            setDialogOpen(true);
        }

      } catch (err) {
        setDialogTitle("Google Error");
        setDialogContent("Failed to get user profile or save to server.");
        setDialogStatus("F");
        setDialogOpen(true);
      } finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      setDialogTitle("Login Failed");
      setDialogContent("Google Authentication failed. Try again.");
      setDialogStatus("F");
      setDialogOpen(true);
      console.error(error);
    }
  });

  return (
    <>
      <div className="flex h-screen w-full bg-white font-sans overflow-hidden">
        <div className="w-full md:w-1/2 flex flex-col relative bg-white overflow-y-auto custom-scrollbar">
          <div className="p-6 md:absolute md:top-8 md:left-8 lg:left-16 w-full md:w-auto flex justify-start">
             <img src={logo_01} alt="Logo" className="h-8 md:h-10 w-auto object-contain" />
          </div>

          <div className="flex-1 flex items-center justify-center px-6 sm:px-12 md:px-16 lg:px-24 xl:px-32 py-10">
            <div className="w-full max-w-2xl">
              <div className="mb-6 md:mb-8">
                <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-2">Sign up</h1>
                <p className="text-gray-500 text-sm">
                  Let's get you all set up so you can access your personal account.
                </p>
              </div>

              <form className="space-y-4 md:space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-gray-600 z-10">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm md:text-base"
                    />
                  </div>
                  <div className="relative flex-1">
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
                </div>

                <div className="relative">
                  <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-gray-600 z-10">
                    Cover Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full border border-gray-300 rounded-md px-4 py-2.5 text-xs md:text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 file:mr-4 file:py-1 file:px-4 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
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
                  <div className="relative flex-1">
                    <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-gray-600 z-10">
                      Confirm Password
                    </label>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm md:text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg md:text-xl"
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRegister}
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white font-medium py-3 rounded-md hover:bg-indigo-700 transition duration-200 shadow-lg disabled:opacity-50 text-sm md:text-base"
                >
                  {loading ? "Creating Account..." : "Create account"}
                </button>

                <p className="text-center text-sm text-gray-600">
                  Already have an account?{" "}
                  <Link 
                    to={`/flikt/${encryptPath("login")}`} 
                    className="text-red-400 font-medium hover:underline"
                  >
                    Login
                  </Link>
                </p>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-400">Or Sign up with</span>
                  </div>
                </div>

                <div className="w-full">
                  <button 
                    type="button" 
                    onClick={() => googleLogin()}
                    className="w-full flex justify-center items-center gap-2 py-3 border border-blue-200 rounded-md hover:bg-gray-50 transition duration-200"
                  >
                    <FcGoogle className="text-xl md:text-2xl" />
                    <span className="text-gray-700 font-medium text-xs md:text-sm">Sign up with Google</span>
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
              alt="Sign up illustration"
              className="max-w-[85%] lg:max-w-[80%] h-auto object-contain z-10"
            />
          </div>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        title={dialogTitle}
        content={dialogContent}
        confirmText="OK"
        onConfirm={handleDialogClose}
        status={dialogStatus}
      />
    </>
  );
}

export default SignUp;