import { useEffect, useState } from 'react';
import { ConfirmProvider } from './components/ConfirmProvider';
import { Tabs, type TabItem } from './components/Tabs';
import { DsaDashboard } from './features/dsa/components/DsaDashboard';
import { DailyPlanner } from './features/plan/DailyPlanner';
import { LearningPlanProvider, useLearningPlan } from './features/plan/LearningPlanContext';
import { RescheduleProvider } from './features/plan/Reschedule';
import { PythonTab } from './features/python/components/PythonTab';
import { StreakBadge } from './features/streak/StreakPanel';
import { SystemDesignTab } from './features/system-design/components/SystemDesignTab';
import { ThemeToggle } from './theme/ThemeToggle';
import { useTheme } from './theme/useTheme';

type TabId = 'dsa' | 'python' | 'system-design' | 'planner';

/** Learning tracks in priority order, then the cross-track planner. DSA is the landing tab. */
const TAB_IDS: TabId[] = ['dsa', 'python', 'system-design', 'planner'];
const DEFAULT_TAB: TabId = 'dsa';

function tabFromHash(): TabId {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return TAB_IDS.includes(hash as TabId) ? (hash as TabId) : DEFAULT_TAB;
}

function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<TabId>(tabFromHash);
  const { theme, toggleTheme } = useTheme();
  const { dsa, python, sd, schedule, today } = useLearningPlan();

  // Keep the tab in the URL (#/dsa, #/python, #/system-design, #/planner) so it is linkable.
  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(tabFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const changeTab = (id: TabId) => {
    setActiveTab(id);
    if (tabFromHash() !== id) window.history.replaceState(null, '', `#/${id}`);
  };

  const todaySessions = schedule.days.get(today)?.sessions.length ?? 0;
  const badge = (done: number, total: number) => <span className="tabs__badge">{percent(done, total)}%</span>;

  const tabs: TabItem<TabId>[] = [
    { id: 'dsa', label: 'DSA', badge: badge(dsa.completed.size, dsa.total) },
    { id: 'python', label: 'Python', badge: badge(python.completed.size, python.total) },
    { id: 'system-design', label: 'System Design', badge: badge(sd.completed.size, sd.total) },
    {
      id: 'planner',
      label: 'Planner',
      badge: todaySessions > 0 ? <span className="tabs__badge tabs__badge--count">{todaySessions}</span> : undefined,
    },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="container app-header__inner">
          <div className="brand">
            <span className="brand__logo" aria-hidden="true">
              {'{ }'}
            </span>
            <div>
              <h1 className="brand__title">DSA for Interview</h1>
              <p className="brand__subtitle">Personal learning workspace</p>
            </div>
          </div>
          <nav className="app-header__nav" aria-label="Learning tracks">
            <Tabs tabs={tabs} activeId={activeTab} onChange={changeTab} ariaLabel="Learning tracks" />
          </nav>
          <div className="app-header__actions">
            <StreakBadge />
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="container app-main">
        <section role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} tabIndex={-1}>
          {activeTab === 'dsa' && <DsaDashboard />}
          {activeTab === 'python' && <PythonTab />}
          {activeTab === 'system-design' && <SystemDesignTab />}
          {activeTab === 'planner' && <DailyPlanner />}
        </section>
      </main>

      <footer className="app-footer">
        <div className="container">
          Progress, plan settings, streaks and theme are saved in this browser only. Clearing site data will reset them.
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LearningPlanProvider>
      <ConfirmProvider>
        <RescheduleProvider>
          <AppShell />
        </RescheduleProvider>
      </ConfirmProvider>
    </LearningPlanProvider>
  );
}
