import React, { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { DisasterProvider, useDisaster } from './context/DisasterContext';
import { AIAgentCenterPage } from './pages/AIAgentCenterPage';
import { DashboardPage } from './pages/DashboardPage';
import { DisasterMapPage } from './pages/DisasterMapPage';
import { ImageAnalysisPage } from './pages/ImageAnalysisPage';
import { ReportsPage } from './pages/ReportsPage';
import { RescuePlanningPage } from './pages/RescuePlanningPage';

const ActivePageView: React.FC = () => {
  const { activePage } = useDisaster();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'map':
      return <DisasterMapPage />;
    case 'image-analysis':
      return <ImageAnalysisPage />;
    case 'agents':
      return <AIAgentCenterPage />;
    case 'rescue-planning':
      return <RescuePlanningPage />;
    case 'reports':
      return <ReportsPage />;
    default:
      return <DashboardPage />;
  }
};

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <DisasterProvider>
      <div className="flex min-h-screen bg-navy-950 text-slate-100">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 p-4 sm:p-6">
            <div className="mx-auto max-w-[1440px]">
              <ActivePageView />
            </div>
          </main>
        </div>
      </div>
    </DisasterProvider>
  );
}

export default App;
