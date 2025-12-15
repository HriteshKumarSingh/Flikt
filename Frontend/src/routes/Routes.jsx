import React, { useContext } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  Navigate,
  Outlet,
  useParams,
} from "react-router-dom";
import Splash from "../modules/splash/components/Splash";
import Login from "../modules/authentication/components/Login";
import SignUp from "../modules/authentication/components/SignUp";
import Dashboard from "../modules/dashboard/components/dashboard";
import AuthContext from "../context/Auth.Context";
import { decryptPath } from "../utility/routeHelper";

const RouteResolver = () => {
  const { action } = useParams();
  const decrypted = decryptPath(action);

  if (decrypted === "signup") return <SignUp />;
  if (decrypted === "login") return <Login />;
  if (decrypted === "dashboard") {
    return (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    );
  }

  return <Navigate to="/" replace />;
};

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/flikt/login" replace />;
  }

  return children ? children : <Outlet />;
};

function AppRoutes() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<Outlet />}>
        <Route index element={<Splash />} />

        <Route path="flikt">
          <Route index element={<Navigate to="/flikt/login" replace />} />

          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />

          <Route path=":action" element={<RouteResolver />} />

          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    )
  );

  return <RouterProvider router={router} />;
}

export default AppRoutes;