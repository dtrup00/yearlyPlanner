import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { PlannerModals } from './components/PlannerModals';
import { Sidebar } from './components/Sidebar';
import { Calendar } from './pages/Calendar';
import { Dashboard } from './pages/Dashboard';
import { Finance } from './pages/Finance';
import { Food } from './pages/Food';
import { Goals } from './pages/Goals';
import { Habits } from './pages/Habits';
import type { ModalState, Page } from './types';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [year, setYear] = useState(2027);
  const [modal, setModal] = useState<ModalState | null>(null);
  const contentRef = useRef<HTMLElement>(null);
  const closeModal = useCallback(() => setModal(null), []);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setModal(null);
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={page} onNavigate={navigate} onSettings={() => setModal({ type: 'settings' })} />
      <div className="workspace">
        <Header page={page} year={year} onYearChange={setYear} onQuickAdd={() => setModal({ type: 'quick-add' })} />
        <main className="content" ref={contentRef}>
          {page === 'dashboard' && <Dashboard year={year} onNavigate={navigate} onOpenModal={setModal} />}
          {page === 'calendar' && <Calendar year={year} onOpenModal={setModal} />}
          {page === 'goals' && <Goals year={year} onOpenModal={setModal} />}
          {page === 'habits' && <Habits year={year} onOpenModal={setModal} />}
          {page === 'finance' && <Finance year={year} onOpenModal={setModal} />}
          {page === 'food' && <Food year={year} onOpenModal={setModal} />}
          <footer className="app-footer"><span>yearly.</span><p>Your whole life, one thoughtful year at a time.</p><small>LOCAL-FIRST · PRIVATE · YOURS</small></footer>
        </main>
      </div>
      {modal && <PlannerModals modal={modal} year={year} onClose={closeModal} onChange={setModal} />}
    </div>
  );
}
