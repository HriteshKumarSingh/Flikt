import React, { createContext, useState, useEffect } from "react";
import storageHelper from "../utility/storageHelper";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await storageHelper.read("user");
        if (storedUser) {
          setUser(storedUser);
        }
      } catch (error) {
        console.error("Error loading user from storage:", error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {

    const persistAndSyncUser = async () => {
      if (loading) return; 
      
      try {
        if (user) {
          await storageHelper.write("user", user);
        } else {
          await storageHelper.remove("user");
        }

        const currentUser = await storageHelper.read("user");
        if (JSON.stringify(user) !== JSON.stringify(currentUser)) {
             setUser(currentUser);
        }

      } catch (error) {
        console.error("Error during user persistence/sync:", error);
      }
    };

    persistAndSyncUser();

  }, [user, loading]); 
  return <AuthContext.Provider value={{ user, setUser, loading }}>{children}</AuthContext.Provider>;
};

export default AuthContext;