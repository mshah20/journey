import { useNavigate } from "react-router";

type landingNavButton = {
    title: string;
    href: string;
}

const navButtons: landingNavButton[] = [{
    "title": "Features",
    "href": "#features"
}, {
    "title": "How It Works",
    "href": "#how-it-works"
}, {
    "title": "FAQ",
    "href": "#faq"
}]

const LandingNavBar = () => {
    const navigate = useNavigate();

    const handleGetStarted = () => {
        navigate('/dashboard')
    }

    return (
        <div className="backdrop-blur-md fixed top-0 left-0 h-16 px-2 md:px-16 w-full flex items-center justify-between z-100">
            <a href="#" className="hidden md:block">Journey</a>

            <div className="flex items-center gap-8">               
                {navButtons.map((navButton, index) => (
                    <a href={navButton.href}
                        className="hover:text-lime-300 duration-300"
                        key={index}
                    >
                        {navButton.title}
                    </a>
                ))}

                <button className="px-6 py-2 rounded-md text-lime-300 border border-lime-300
                    hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer duration-300"
                    onClick={() => handleGetStarted()}
                >
                    Get Started
                </button>
            </div>
            
        </div>
    )
}

export default LandingNavBar;