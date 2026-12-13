import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("studyflow_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("studyflow_token");
    if (!token) return;
    api.get("/auth/me").then(({ data }) => {
      setUser(data);
      localStorage.setItem("studyflow_user", JSON.stringify(data));
    }).catch(() => {
      localStorage.removeItem("studyflow_token");
      localStorage.removeItem("studyflow_user");
      setUser(null);
    });
  }, []);

  const persist = (data) => {
    localStorage.setItem("studyflow_token", data.token);
    localStorage.setItem("studyflow_user", JSON.stringify({ _id: data._id, name: data.name, email: data.email }));
    setUser({ _id: data._id, name: data.name, email: data.email });
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      persist(data);
      return data;
    } finally { setLoading(false); }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      persist(data);
      return data;
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem("studyflow_token");
    localStorage.removeItem("studyflow_user");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
