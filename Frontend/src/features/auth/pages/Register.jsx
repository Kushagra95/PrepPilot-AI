import React, { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Register = () => {

    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const { user, loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            await handleRegister({ username, email, password })
            navigate('/home')
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Registration failed. Please try again."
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
                    <h1>Create Account</h1>
                    <p>Join PrepPilot AI and prepare smarter</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            type="text"
                            id="username"
                            placeholder="Enter username"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            id="email"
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
                            placeholder="Create password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button className="auth-submit-button" type="submit" disabled={submitting}>
                        {submitting ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <div className="auth-footer">
                    <p>
                        Already have an account?
                        <Link to="/login"> Login</Link>
                    </p>
                </div>

            </div>
        </main>
    )
}

export default Register
