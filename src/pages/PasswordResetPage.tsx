import { useState } from "react";
import axios from "axios";
import loginBackground from "../media/login-bg.png";
import ErrorPopup from "../components/ErrorPopup";
import { showNotification } from "../utils/showNotification";
import type { NotificationState } from "../utils/showNotification";

const PasswordResetPage = () => {
    const [email, setEmail] = useState("");
    const [notification, setNotification] = useState<NotificationState>({
        message: "",
        show: false
    });
    const [successMessage, setSuccessMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handlePasswordReset = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSubmitting(true);
        setSuccessMessage("");

        try {
            const { data } = await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/reset-password`,
                { email }
            );
            setSuccessMessage(data.message);
        } catch (error) {
            const message = axios.isAxiosError(error) &&
                typeof error.response?.data?.message === "string"
                ? error.response.data.message
                : "Unable to send a password reset email. Please try again.";
            showNotification(setNotification, message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            {notification.show &&
                <ErrorPopup message={notification.message} />
            }

            <img src={loginBackground} alt="Glowing Green Wavy Horizontal Line" className="right-0 max-h-screen min-w-screen fixed" />
            <div className="bg-carbon/90 px-6 py-10 w-[400px] max-w-[85%] rounded-lg absolute left-1/2 top-1/2 translate-x-[-50%] translate-y-[-50%]">
                <h1 className="text-lime-300 text-6xl text-center select-none font-serif">Journey</h1>
                <h2 className="mt-4 text-center text-xl">Reset your password</h2>
                <p className="mt-2 text-center text-sm text-gray-300">
                    Enter your email and we&apos;ll send you a password reset link.
                </p>

                <form onSubmit={handlePasswordReset}>
                    <div className="mt-4">
                        <label htmlFor="reset-email" className="my-1 block">Email</label>
                        <input
                            id="reset-email"
                            className="w-full p-1 rounded border"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </div>

                    <button
                        className="w-full mt-8 mb-2 p-2 rounded text-lime-300 border border-lime-300
                            hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer active:scale-[0.98]
                            duration-300 disabled:cursor-not-allowed disabled:opacity-50"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                {successMessage && (
                    <p className="mt-2 text-center text-sm text-lime-300" role="status">
                        {successMessage}
                    </p>
                )}

                <div className="text-center text-xs mt-4">
                    <a href="/login" className="text-blue-500 hover:underline">Back to Log In</a>
                </div>
            </div>
        </>
    );
};

export default PasswordResetPage;
