import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { useAuth } from "../context/AuthContext";

export default function PublicLayout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col bg-transparent pb-20 md:pb-0 overflow-x-clip">
      <Navbar user={user} />
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 md:py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
