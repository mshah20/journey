import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

type navButton = {
    title: string;
    link: string;
}

const navButtons: navButton[] = [{
    "title": "Dashboard",
    "link": "/dashboard"
}, {
    "title": "My Boards",
    "link": "/boards"
}, {
    "title": "Stats",
    "link": "/stats"
}]

const NavBar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleNavLink = (navLink: string) => {
        navigate(navLink)
    }

    const handleLogOut = () => {
        logout()
        navigate('/');
    }

    return (
        <div className="backdrop-blur-md fixed top-0 left-0 h-16 px-2 md:px-16 w-full flex items-center justify-between z-10">
            <a href="#" className="hidden md:block">Journey</a>

            <div className="flex items-center gap-8">               
                {navButtons.map((navButton, index) => (
                    <button onClick={() => handleNavLink(navButton.link)}
                        className="cursor-pointer hover:text-lime-300 duration-300"
                        key={index}
                    >
                        {navButton.title}
                    </button>
                ))}

                <button className="cursor-pointer hover:text-lime-300 duration-300"
                    onClick={handleLogOut}
                >
                    Log Out
                </button>
            </div>
        </div>
    )
}

export default NavBar;