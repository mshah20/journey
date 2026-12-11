import { useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import loginBackground from "../media/login-bg.png";
import ErrorPopup from "../components/ErrorPopup";
import { showNotification } from "../utils/showNotification";
import type { NotificationState } from "../utils/showNotification";
import getApiErrorMessage from "../utils/getApiErrorMessage";

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate()
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        show: false
    })
    
    const handleLogin = useCallback(async (email: string, password: string) => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/login`, {
                email,
                password
            })

            const { idToken } = res.data;
      
            login(idToken)
            navigate("/dashboard");
        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to log in. Please try again."))
        }
    }, [login, navigate])

    useEffect(() => {
        const handleEnterKey = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
                handleLogin(email, password)
            }
        }

        window.addEventListener("keydown", handleEnterKey)

        return () => window.removeEventListener("keydown", handleEnterKey)
    }, [email, password, handleLogin])
    
    return (
        <>
            {notification.show && 
                <ErrorPopup message={notification.message} />
            }

            <img src={loginBackground} alt="Glowing Green Wavy Horizontal Line" className="right-0 max-h-screen min-w-screen fixed" />
            <div className="bg-carbon/90 px-6 py-10 w-[400px] max-w-[85%] rounded-lg absolute left-1/2 top-1/2 translate-x-[-50%] translate-y-[-50%]">
                <h1 className="text-lime-300 text-6xl text-center select-none font-serif">Journey</h1>            

                <div className="mt-4">
                    <p className="my-1">Email</p>
                    <input className="w-full p-1 rounded border"
                        value={email}
                        onChange={(e) => {setEmail(e.target.value)}}
                    />
                </div>

                <div className="mt-4">
                    <p className="my-1">Password</p>
                    <input className="w-full p-1 rounded border"
                        type="password"
                        value={password}
                        onChange={(e) => {setPassword(e.target.value)}}
                    />
                </div>

                <div className="text-right text-xs mt-2">
                    <a href="/reset-password" className="text-blue-500 hover:underline">Forgot password?</a>
                </div>

                <button className="w-full mt-8 mb-2 p-2 rounded text-lime-300 border border-lime-300 
                    hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer active:scale-[0.98]
                    duration-300"
                    onClick={() => handleLogin(email, password)}
                >
                    Log In
                </button>

                <div className="text-center text-xs mt-2">
                    <span>Don't have an account? </span>
                    <a href="http://localhost:5173/signup" className="text-blue-500 hover:underline">Create an account</a>
                </div>
            </div>
        </>                
    )
}

export default LoginPage;