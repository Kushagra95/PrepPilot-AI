import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

const NotFound = () => {
    const { user } = useAuth();

    return (
        <main className="error-screen">
            <h1>404 - Page Not Found</h1>
            <p>The page you are looking for does not exist.</p>
            <div className="error-screen__actions">
                <Link to={user ? "/home" : "/login"} className="button primary-button">
                    {user ? "Go to Dashboard" : "Go to Login"}
                </Link>
            </div>
        </main>
    );
};

export default NotFound;
