import React from "react";
import Router from "../src/routes/Routes";
import { AuthProvider } from "./context/Auth.Context";

function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}

export default App;
