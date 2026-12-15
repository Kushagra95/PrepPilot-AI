import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";

const RootRedirect = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <main className="loading-screen"><h1>Loading...</h1></main>;
    }

    return <Navigate to={user ? "/home" : "/login"} replace />;
};

export default RootRedirect;
