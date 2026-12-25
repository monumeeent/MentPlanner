import React from 'react';
import { PlannerProvider, usePlanner } from './store/PlannerContext';
import { SidebarRail } from './components/SidebarRail';
import { RightPanel } from './components/RightPanel';
import { GlobalModals } from './components/Modals';
import { TodayView } from './views/TodayView';
import { CalendarView } from './views/CalendarView';
import { PlansView } from './views/PlansView';
import { JournalView } from './views/JournalView';
import { AccountView } from './views/AccountView';
import { HealthView } from './views/HealthView';
import { MoneyView } from './views/MoneyView';
import { FamilyView } from './views/FamilyView';
import { LibraryView } from './views/LibraryView';
import { SlotFiveView } from './views/SlotFiveView';

const PlannerShell: React.FC = () => {
  const { route, asideOpen, toast } = usePlanner();

  const renderView = () => {
    switch (route) {
      case 'today':
        return <TodayView />;
      case 'calendar':
        return <CalendarView />;
      case 'garden':
      case 'yoga':
      case 'athlete':
      case 'student':
      case 'travel':
        return <SlotFiveView />;
      case 'plans':
        return <PlansView />;
      case 'health':
        return <HealthView />;
      case 'money':
        return <MoneyView />;
      case 'family':
        return <FamilyView />;
      case 'library':
        return <LibraryView />;
      case 'journal':
        return <JournalView />;
      case 'account':
        return <AccountView />;
      default:
        return <TodayView />;
    }
  };

  return (
    <div className={`dl-shell ${asideOpen ? '' : 'collapsed'}`}>
      <SidebarRail />
      <main className="dl-main">{renderView()}</main>
      <RightPanel />
      <GlobalModals />
      {toast && <div className="dl-toast">{toast}</div>}
    </div>
  );
};

export const App: React.FC = () => (
  <PlannerProvider>
    <PlannerShell />
  </PlannerProvider>
);

export default App;
