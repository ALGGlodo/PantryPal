import { useState } from "react";
import { Mail } from "lucide-react"
import {LockKeyhole} from "lucide-react"
import {UserPen} from "lucide-react"
import {BadgeCheck} from "lucide-react"
import {auth} from "../firebase"
import{
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
}from "firebase/auth"


function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault();

    if(isSignUp){
      const passwordError = inputValidation(password);
      if(passwordError) {
        setError(passwordError);
        return;
      }
      if(password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }
    setError("");

    try{
      if(isSignUp){
        const result = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(result.user, {displayName: name})
      }else{
        await signInWithEmailAndPassword(auth, email, password)
      }
      console.log("Authentication successful");
    } catch(error){
      console.error("Authentication error:", error);
      setError("Authentication failed. Please check your credentials and try again.");
    }
  };

  const inputValidation = (pw) => {

    if(pw.length < 8) return "Password must be at least 8 characters long";
    if(pw.length > 15) return "Password must be less than 15 characters long";
    if(pw.includes(" ")) return "Password must not contain spaces";
    if(!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
    if(!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
    if(!/[0-9]/.test(password)) return "Password must contain at least one number";
    if (!/\d/.test(pw)) return "Password needs a number"
    return "";
  };

  return (
    //EMAIL
    <form className="AuthForm" onSubmit={handleSubmit}>

      <h1 className="auth-title">
        {isSignUp ? "Create your account." : "Welcome back, Chef!"}
      </h1>

      <p className="auth-subtitle">
        {isSignUp ? "Tell us a bit about yourself." : "Sign in to continue."}
      </p>

      {isSignUp && (
        <>
          <label htmlFor="name"><UserPen size={18} />Name</label>
          <input
            id="name"
            type="text"
            value={name}
            placeholder="Enter your name"
            required
            onChange={(e) => setName(e.target.value)}
          />
        </>
      )}

      <label htmlFor="email"> <Mail size={18} />Email</label>
      <input
        id="email"
        type="email"
        value={email}
        placeholder="Enter your email"
        required
        onChange={(e) => setEmail(e.target.value)}
      />

      <label htmlFor="password"><LockKeyhole size={18} />Password</label>
      <div className="password-row">
        <input
        id="password"
        type={showPassword ? "Text" : "Password"}
        value={password}
        placeholder="Enter your password"
        required
        onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className="btn-link"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
      
      {isSignUp && (
        <>
          <label htmlFor="confirmPassword"><BadgeCheck size={18} />Confirm Password</label>
          <div className="password-row">
            <input
              id="confirmPassword"
              type={showConfirm ? "Text" : "Password"}
              value={confirmPassword}
              placeholder="Confirm your password"
              required
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              className="btn-link"
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>
        </>
      )}

      {error && <p className="error-text">{error}</p>}
      <button type="submit" className="AuthForm-button">
        {isSignUp ? "Sign Up" : "Sign In"}
      </button>

      <p className="AuthForm-toggle">
        {isSignUp ? "Already have an account?" : "New to PantryPal?"}
        <button type="button" className="btn-link" onClick={() => setIsSignUp(!isSignUp)}>
          {isSignUp ? "Sign In" : "Sign Up"}
        </button>
      </p>
    </form>
  );
}

export default AuthForm;
