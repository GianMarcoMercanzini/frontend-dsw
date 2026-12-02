import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function PublicOnlyRoute({children}){

    const {usuario, loading} = useAuth();
    if (loading) return null;
    if (usuario) return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/home'} replace />;
    return children ?? <Outlet />; // sin children, funciona como ruta de layout

}