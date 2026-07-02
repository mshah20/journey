import './App.css'
import {
    BrowserRouter as Router,
    Routes,
    Route
  } from "react-router-dom";

import LandingPage from './pages/LandingPage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from "./pages/DashboardPage";
import BoardsPage from './pages/BoardsPage';
import StatsPage from './pages/StatsPage';
import { AppProviders } from './context/AppProviders';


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
}, {
  'path': '/boards',
  'element': <BoardsPage />
}, {
  'path': '/stats',
  'element': <StatsPage />
}]

const App = () => {
  return (
    <AppProviders>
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
    </AppProviders>
  )
}

export default App
