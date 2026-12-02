import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WelcomePage } from './pages/WelcomePage';
import { JourneyInputPage } from './pages/JourneyInputPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { ResultsPage } from './pages/ResultsPage';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <div className="flex min-h-[100dvh] flex-col bg-[#FFF9FB] text-[#1F1221] dark:bg-[#140B16] dark:text-pink-50">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<WelcomePage />} />
                <Route path="/plan" element={<JourneyInputPage />} />
                <Route path="/analyze" element={<ProcessingPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}
