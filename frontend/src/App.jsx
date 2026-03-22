import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import { clearAuthData, getUser, isLoggedIn, setAuthData } from "./utils/storage";

function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [currentUser, setCurrentUser] = useState(getUser());

  function handleLoginSuccess(token, user) {
    setAuthData(token, user);
    setCurrentUser(user);
    setLoggedIn(true);
  }

  function handleLogout() {
    clearAuthData();
    setCurrentUser(null);
    setLoggedIn(false);
  }

  if (!loggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return <DashboardPage user={currentUser} onLogout={handleLogout} />;
}

export default App;