import { useEffect, useState, type CSSProperties } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Signature from "./components/Signature";
import { ScrollManager } from "./lib/scroll";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import HomePage from "./pages/HomePage";

const INTRO_SECONDS = 1.4;

function Shell() {
  const { pathname } = useLocation();
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), (INTRO_SECONDS + 1.1) * 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <ScrollManager />
      {/* The signature is written on the dark, then the page opens over it. */}
      {intro && (
        <div className="fixed inset-0 grid place-items-center bg-ink text-paper motion-reduce:hidden">
          <Signature draw className="h-[42vh]" />
        </div>
      )}
      <Navbar />
      <main
        key={pathname}
        className="iris-in relative z-10"
        style={{ "--iris-delay": intro ? `${INTRO_SECONDS}s` : "0s" } as CSSProperties}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
