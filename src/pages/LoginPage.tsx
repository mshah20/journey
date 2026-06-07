import { useNavigate } from "react-router";
import { useState } from "react";
import axios from "axios";
import loginBackground from "../media/login-bg.png";

const LoginPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const handleLogin = async (email: string, password: string) => {
        const res = await axios.post("http://localhost:3000/login", {
            email,
            password
        });

        if (res.status == 200) {
            const { idToken, uid } = res.data;

            localStorage.setItem("idToken", idToken);
            localStorage.setItem("uid", uid);

            navigate("/dashboard");
        } else {
            console.error(res.data.message)
        }
    }
    
    return (
        <>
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