import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../../context/Auth.Context";
import storageHelper from "../../../utility/storageHelper";
import { logoutUser } from "../../authentication/models/Authentication.Models";
import Dialog from "../../../components/Dialog";
import { FaUser, FaEnvelope, FaSignOutAlt } from "react-icons/fa";
import { encryptPath } from "../../../utility/routeHelper";

function Dashboard() {
  const { user, loading, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState("");
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogStatus, setDialogStatus] = useState("P");
  
  const defaultPlaceholderUrl = "https://placehold.co/100x100/f3f4f6/6366f1?text=User";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-[#f8f9fa]">
        <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-2 border-indigo-600"></div>
        <p className="mt-4 text-gray-500 font-medium text-sm md:text-base">Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const displayUser = {
    name: user.fullName ? user.fullName.toUpperCase() : "NO NAME PROVIDED",
    email: user.email || "No Email Provided",
    profilePictureUrl: user.coverImage 
      ? `${user.coverImage}` 
      : defaultPlaceholderUrl,
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      const response = await logoutUser();
      
      if (response.code === 200) {
        setDialogTitle("Success");
        setDialogContent(response.message);
        setDialogStatus("S");
        setDialogOpen(true);
      } else {
        setDialogTitle("Logout Failed");
        setDialogContent(response.message || "Logout failed. Please try again.");
        setDialogStatus("F");
        setDialogOpen(true);
      }
    } catch (error) {
      setDialogTitle("Error");
      setDialogContent("An error occurred during logout. Please try again.");
      setDialogStatus("F");
      setDialogOpen(true);
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleDialogConfirm = async () => {
    setDialogOpen(false);
    if (dialogStatus === "S") {
      await storageHelper.remove("user");
      setUser(null);
      // Navigating to encrypted login path
      navigate(`/flikt/${encryptPath("login")}`);
    }
  };

  return (
    <>
      <div className="min-h-screen w-full bg-[#f3f4f9] font-sans flex items-center justify-center p-4 md:p-6 lg:p-8">
        <div className="w-full max-w-2xl">
          <div className="mb-6 md:mb-8 text-center">
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 text-sm md:text-base mt-1 md:mt-2">Manage your account information</p>
          </div>

          <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-1.5 md:h-2 w-full bg-indigo-600"></div>
            
            <div className="p-6 sm:p-10 md:p-12">
              <div className="flex flex-col items-center">
                <div className="relative mb-4 md:mb-6">
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-indigo-50 p-1 bg-white shadow-sm">
                    <img
                      src={displayUser.profilePictureUrl}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = defaultPlaceholderUrl;
                      }}
                    />
                  </div>
                </div>

                <div className="text-center mb-8 md:mb-10">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight break-words px-2">
                    {displayUser.name}
                  </h2>
                  <p className="text-indigo-600 font-medium text-xs md:text-sm mt-1 uppercase tracking-widest">
                    Account Member
                  </p>
                </div>

                <div className="w-full space-y-3 md:space-y-4">
                  <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-lg md:rounded-xl bg-gray-50 border border-gray-100 transition-colors">
                    <div className="bg-white p-2 md:p-2.5 rounded-lg shadow-sm">
                      <FaUser className="text-gray-400 text-sm md:text-base" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] md:text-[10px] uppercase font-bold text-gray-400 tracking-wider">Full Name</p>
                      <p className="text-gray-800 font-medium text-sm md:text-base truncate">{displayUser.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-lg md:rounded-xl bg-gray-50 border border-gray-100 transition-colors">
                    <div className="bg-white p-2 md:p-2.5 rounded-lg shadow-sm">
                      <FaEnvelope className="text-gray-400 text-sm md:text-base" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] md:text-[10px] uppercase font-bold text-gray-400 tracking-wider">Email Address</p>
                      <p className="text-gray-800 font-medium text-sm md:text-base truncate">{displayUser.email}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 md:mt-10 w-full">
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="w-full bg-white border border-red-200 text-red-500 font-semibold py-3 md:py-3.5 rounded-lg md:rounded-xl hover:bg-red-50 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 text-sm md:text-base"
                  >
                    {logoutLoading ? (
                      <div className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4 md:h-5 md:w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Logging out...
                      </div>
                    ) : (
                      <>
                        <FaSignOutAlt className="text-xs md:text-sm" />
                        Log Out
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <p className="mt-6 md:mt-8 text-center text-gray-400 text-[10px] md:text-xs">
            © 2025 Flikt Account Management
          </p>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={dialogTitle}
        content={dialogContent}
        confirmText="OK"
        onConfirm={handleDialogConfirm}
        status={dialogStatus}
      />
    </>
  );
}

export default Dashboard;