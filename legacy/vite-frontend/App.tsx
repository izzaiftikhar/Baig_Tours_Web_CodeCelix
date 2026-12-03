import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ToursPage from "./pages/ToursPage";
import DestinationsPage from "./pages/DestinationsPage";
import TourDetailsPage from "./pages/TourDetailsPage";
import HomePage from "./pages/HomePage";

function App() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    setPathname(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#171714]">
      <Navbar currentPath={pathname} onNavigate={navigate} />
      <main>
        {pathname === "/" ? (
          <HomePage onNavigate={navigate} />
        ) : pathname === "/tours" ? (
          <ToursPage onNavigate={navigate} />
        ) : pathname.startsWith("/destinations") ? (
          <DestinationsPage onNavigate={navigate} />
        ) : pathname.startsWith("/tours/") ? (
          <TourDetailsPage tourSlug={pathname.split("/")[2]} onNavigate={navigate} />
        ) : (
          <HomePage onNavigate={navigate} />
        )}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default App;
