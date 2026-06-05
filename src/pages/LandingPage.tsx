import LandingNavBar from "../components/LandingPage/LandingNavBar.tsx";
import Feature from "../components/LandingPage/Feature.tsx";
import Step from "../components/LandingPage/Step.tsx";
import Question from "../components/LandingPage/Question.tsx";

import { ChevronDownIcon } from '@heroicons/react/24/outline';

import { useNavigate } from "react-router";

import { features, steps, faq } from "../data/LandingPage.js";

const LandingPage = () => {
    const navigate = useNavigate();

    const handleGetStarted = () => {
        navigate('/login')
    }

    return (
        <>
            <LandingNavBar />
            
            <section className="relative flex flex-col items-center text-center min-h-screen pb-24">
                <div className="mt-[25vh]">
                    <h1 className="text-8xl font-bold">
                        The 
                        <span className="text-lime-300"> Journey</span>
                        <br />
                        To Your Future       
                    </h1>

                    <p className="p-8 text-gray-400">
                        Improve your job search by getting ahead of the curve. We provide the tools, you choose the path.
                    </p>

                    <div className="flex flex-col items-center md:grid md:grid-cols-4 gap-4">
                        <button className="md:col-start-2 px-6 py-2 rounded-md text-lime-300 border border-lime-300
                            hover:bg-lime-300 hover:text-gray-800 hover:shadow-lg hover:shadow-lime-300/50 hover:cursor-pointer
                            duration-300"
                            onClick={() => handleGetStarted()}
                        >
                            Get Started
                        </button>

                        <a className="md:cols-start-3 px-6 py-2 rounded-md border border-white/75
                            hover:bg-gray-200 hover:text-gray-800 hover:shadow-lg hover:shadow-gray-200/50 hover:cursor-pointer
                            duration-300" 
                            href="#features"
                        >
                            Learn More
                        </a>
                    </div>                    
                </div>      

                <div className="absolute flex items-center justify-center mt-12 bottom-3">
                    <a href="#features">
                        <ChevronDownIcon className="h-6 animate-bounce cursor-pointer" />
                    </a>
                </div>
                                   
            </section>

            <section id="features" className="py-20 px-4 bg-black/30 min-h-screen">
                <div className="mb-12 text-center">
                    <h1 className="font-bold text-4xl mb-1 px-2">
                        Track your applications in one place.
                    </h1>
                    <h2 className="text-gray-400 text-lg px-8">
                        Eliminating your time wasted so you can spend it on what matters.
                    </h2>
                </div>

                <div className="flex justify-center">
                    <div className="p-4 md:p-0 md:ml-[168px] flex flex-col gap-4">
                        {features.map((feature, index) => (
                            <Feature title={feature.title} 
                                desc={feature.desc} 
                                offset={(index * 56)}
                                icon={feature.icon}
                                key={feature.title}
                            />
                        ))}   
                    </div>         
                </div>
            </section>

            <section id="how-it-works"
                className="py-20 px-4 bg-black/30 min-h-screen"
            >
                <div className="mb-12 text-center">
                    <h1 className="font-bold text-4xl mb-1 px-2">
                        It's as simple as 1-2-3.
                    </h1>
                    {/* <h2 className="text-lg px-8">
                        Eliminating your time wasted so you can spend it on what matters.
                    </h2> */}
                </div>

                <div className="flex justify-center">
                    <div className="mt-15 flex flex-col gap-4">
                        {steps.map((step) => (
                            <Step num={step.num} 
                                desc={step.desc}
                                img={step.img}
                                key={step.num}
                            />
                        ))}   
                    </div>
                </div>
            </section>

            <section id="faq"
                className="py-20 px-4 min-h-screen"
            >
                <div className="mb-12 text-center">
                    <h1 className="font-bold text-4xl mb-1 px-2">
                        Frequently Asked Questions
                    </h1>
                    {/* <h2 className="text-lg px-8">
                        Eliminating your time wasted so you can spend it on what matters.
                    </h2> */}
                </div>
                {/* FAQ
                - Why do this
                Job posting often get deleted after some time, but you may still want to see. */}
            
                <div className="flex justify-center">
                    <div className="mt-15 flex flex-col gap-4">
                        {faq.map((question, index) => (
                            <Question ques={question.q} 
                                ans={question.a}
                                key={index}
                            />
                        ))}   
                    </div>
                </div>

            </section>
        </>                
    )
}

export default LandingPage;