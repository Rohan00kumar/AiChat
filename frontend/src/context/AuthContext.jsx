import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({
    user_id: "11111111-1111-1111-1111-111111111111",
    email: "rohan.sharma@enterprise.com",
    full_name: "Rohan Sharma",
    role_name: "Employee", // Employee, HR, Admin
    employee_code: "EMP-10024",
    department: "Engineering"
  });

  const [token, setToken] = useState("mock-jwt-token-2026");

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
