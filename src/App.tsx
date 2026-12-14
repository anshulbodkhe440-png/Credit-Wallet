import React from 'react';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { Navbar } from './components/Navbar';
import { SessionsView } from './components/SessionsView';
import { ToastContainer } from './components/ToastContainer';
import { WalletView } from './components/WalletView';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';

const SkillSwapShell: React.FC = () => {
  const { activeModule } = useSkillSwap();

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-hidden ${
        activeModule === 'landing' ? 'bg-[#18191D]' : 'bg-[#F4F4F5]'
      }`}
    >
      <Navbar />
      <main className="flex-1">
        {activeModule === 'landing' && <LandingPage />}
        {activeModule === 'marketplace' && <MarketplaceView />}
        {activeModule === 'wallet' && <WalletView />}
        {activeModule === 'sessions' && <SessionsView />}
        {activeModule === 'mentor' && <MentorDeskView />}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <SkillSwapProvider>
      <SkillSwapShell />
    </SkillSwapProvider>
  );
}
