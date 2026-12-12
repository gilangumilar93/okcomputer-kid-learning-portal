import { BrowserRouter, Routes, Route, Outlet } from "react-router";
import { TRPCProvider } from "./providers/trpc";
import Home from "./pages/Home";
import LearnMap from "./pages/LearnMap";
import LessonPlay from "./pages/LessonPlay";
import ParentDashboard from "./pages/ParentDashboard";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<TRPCProvider><Outlet /></TRPCProvider>}>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<LearnMap />} />
          <Route path="/lesson/:id" element={<LessonPlay />} />
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
