//import { useState } from 'react'
import './App.css'
import {auth} from "./firebase"
import { useState, useEffect } from "react"
import {onAuthStateChanged} from "firebase/auth"
import AuthForm from "./components/AuthForm"
import Home from "./components/Home"
//import loginArt from "./assets/login-art.svg"


function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  if(loading) return <p>Loading...</p>

  if (user) return <Home user={user} />

  return (
    <div className="auth-screen">
      <header className="brand">
        <span className="brand-name">Pantry<span style={{ color: "var(--yolk)" }}>Pal.</span></span>
    </header>

    <main className="AuthPage">
      {user ? (
        <>
        <h1>Hi, {user.displayName || "Chef"}!</h1>
        <button className="btn-primary" onClick={() => (auth)}>
          Sign Out
        </button>
        </>
      ) : (
        <AuthForm />
      )}
    </main>
    </div>
    )
}

export default App
