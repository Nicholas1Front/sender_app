import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./modules/auth/auth.routes";
import { LoginPage } from "./modules/auth/login.page";
import { RegisterPage } from "./modules/auth/register.page";
import { ProfilePage } from "./modules/users/profile.page";
import { PublicUserProfilePage } from "./modules/users/public-user-profile.page";
import { UserSearchPage } from "./modules/users/user-search.page";

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/profile" replace />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/users" element={<UserSearchPage />} />
        <Route path="/users/:userId" element={<PublicUserProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
