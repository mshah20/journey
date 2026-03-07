// import './App.css'
import {
    BrowserRouter as Router,
    Routes,
    Route
  } from "react-router-dom";

import LandingPage from './pages/LandingPage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from "./pages/DashboardPage";


// Job Boards Tab
// - Recommended Boards, Trending (FAANG)
// - Add Custom Boards

// Applied Tab
// - Add Applied Jobs 
// 	- Link
// 	- Company
// 	- Description
// 	- Date

// Stats Tab?

const routes = [{
  'path': '/',
  'element': <LandingPage />
}, {
  'path': '/signup',
  'element': <SignupPage />
}, {
  'path': '/login',
  'element': <LoginPage />
}, {
  'path': '/dashboard',
  'element': <DashboardPage />
}]

const App = () => {
  return (
      <Router>
            <Routes>
                {routes.map((route, index) => (
                    <Route 
                        key={index}
                        path={route.path}
                        element={route.element}
                    />
                ))}
            </Routes>
    </Router>
  )
}

export default App
