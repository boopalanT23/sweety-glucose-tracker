import { useState } from "react";
import api from "../services/api";
import AuthContext from "./AuthContext";

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("sweety_user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("sweety_token");
    });

    // Register
    const register = async (name, email, password) => {
        const response = await api.post("/users/register", {
            name,
            email,
            password
        });

        return response.data;
    };

    // Login
    const login = async (email, password) => {
        const response = await api.post("/users/login", {
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem("sweety_token", token);
        localStorage.setItem("sweety_user", JSON.stringify(user));

        setToken(token);
        setUser(user);

        return user;
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("sweety_token");
        localStorage.removeItem("sweety_user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                register,
                login,
                logout,
                isAuthenticated: Boolean(token)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};