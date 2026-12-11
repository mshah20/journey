import { useNavigate } from "react-router";
import { useState } from "react";
import axios from "axios";
import loginBackground from "../media/login-bg.png";
import ErrorPopup from "../components/ErrorPopup";
import { showNotification } from "../utils/showNotification";
import type { NotificationState } from "../utils/showNotification";
import getApiErrorMessage from "../utils/getApiErrorMessage";

const SignupPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        show: false
    })

    const handleSignup = async (email: string, password: string) => {
        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/signup`, {
                email,
                password
            })

            navigate('/login')
        } catch (error) {
            console.error(error)
            showNotification(setNotification, getApiErrorMessage(error, "Unable to sign up. Please try again."))
        }
    }
    
    return (
        <>
            {notification.show && 
                <ErrorPopup message={notification.message} />
            }

            <img src={loginBackground} alt="Glowing Green Wavy Horizontal Line" className="right-0 max-h-screen min-w-screen fixed" />
            <div className="bg-carbon/90 px-6 py-10 w-100 max-w-[85%] rounded-lg absolute left-1/2 top-1/2 translate-x-[-50%] translate-y-[-50%]">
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

                <button className="w-full mt-8 mb-2 p-2 rounded text-lime-300 border border-lime-300 
                    hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer active:scale-[0.98]
                    duration-300"
                    onClick={() => handleSignup(email, password)}
                >
                    Sign Up
                </button>

                <div className="text-center text-xs mt-2">
                    <span>Already have an account? </span>
                    <a href="http://localhost:5173/login" className="text-blue-500 hover:underline">Log In</a>
                </div>
            </div>
        </>                
    )
}

export default SignupPage;