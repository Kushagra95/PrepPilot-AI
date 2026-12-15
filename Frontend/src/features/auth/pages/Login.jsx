import React, { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Login = () => {

    const { user, loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            await handleLogin({ email, password })
            navigate('/home')
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Invalid email or password. Please try again."
            )
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return <main className="auth-page"><h1>Loading...</h1></main>
    }

    if (user) {
        return <Navigate to="/home" replace />
    }

    return (
        <main className="auth-page">
            <div className="form-container">

                <div className="auth-heading">
                    <h1>Welcome Back</h1>
                    <p>Login to continue with PrepPilot AI</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email address"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button className="auth-submit-button" type="submit" disabled={submitting}>
                        {submitting ? "Logging in..." : "Login"}
                    </button>

                </form>

                <div className="auth-footer">
                    <p>
                        Don't have an account?
                        <Link to="/register"> Register</Link>
                    </p>
                </div>

            </div>
        </main>
    )
}

export default Login
