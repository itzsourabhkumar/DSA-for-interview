# DSA-for-interview

A frontend-only personal learning workspace with three prioritised tracks on one realistic, editable timeline:

1. **DSA**: Striver's A2Z DSA Sheet (455 questions). Highest priority.
2. **Python**: beginner to professional Python, AI engineering and RAG (104 topics, exercises and projects).
3. **System Design**: 17-module roadmap plus 16 interview problems.

There's also a cross-track **Planner** with a daily learning **streak**.

## Run it

```bash
npm install
npm run dev        # start the dev server
npm test           # unit tests (scheduler, streaks, plan model)
npm run typecheck  # TypeScript only
npm run build      # typecheck + production build into dist/
```

## Deploy (GitHub Pages)

The live site is https://itzsourabhkumar.github.io/DSA-for-interview/. The repo holds source code (`index.html` loads `/src/main.tsx`), which browsers can't run directly, so Pages must serve the **built** app.

- `.github/workflows/deploy-pages.yml` runs the tests, builds and deploys `dist/` on every push to `main`. It can also be run by hand from the Actions tab.
- `vite.config.ts` sets `base: '/DSA-for-interview/'` for builds so asset URLs include the repo subpath. If the repo is renamed or a custom domain is used, change it there.
- One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**. If Pages is set to "Deploy from a branch", it serves the raw source and the page stays blank.

## How scheduling works

The scheduler (`src/lib/scheduler.ts`) is capacity-based. It does not spread tasks evenly over the date range.

- **Study time per day** (editable in Plan settings): 1.5 h Mon–Fri and 4 h on Saturday and Sunday by default. 10% of every day is kept free for **revision and catch-up**.
- **Priorities:** the rest of each day is split by priority share, by default **DSA 60% · Python 25% · System Design 15%**. Each track uses only its own share, so editing one track never moves another track's dates inside the plan. When a track is finished, its share passes to the remaining tracks.
- **Estimates and sessions:** every task has a time estimate in minutes, based on difficulty and type. Long tasks (projects, interview problems) are split into sessions of at least 10 minutes, and order within a track is always preserved.
- **Fit:** tasks that don't fit before the end date are **not dropped**. They are scheduled after it and marked "After end date", and the app shows when everything would be done and offers to extend the end date.

### Changing dates (always confirmed)

| Action | Where | Effect after you confirm |
| --- | --- | --- |
| Start / end date, study time, priorities, buffer | Plan settings → *Review & apply* | Completed tasks keep their dates. Pending work, including overdue tasks, is rescheduled from today. |
| Reset to default dates | Plan settings | Back to 02 Dec 2026 – 02 Mar 2027 with default study time and priorities. Custom module dates are cleared. |
| Module, sub-module or task date | Click any date chip | That item starts on or after the chosen date. Later items in the same track move with it; earlier ones don't. |
| Catch up | Planner → Overdue | Overdue work is rescheduled from today. |

Every change opens an in-app dialog showing how many tasks move, the new finish date and any conflicts. Choosing **No / Cancel**, pressing Escape or clicking outside the dialog changes nothing.

### Streaks

A day counts when at least one task in any track is completed on that local calendar date. Several completions on one day count once. The streak survives until the end of a day with no activity. The best streak is kept even after a streak breaks.

## Default plan vs. reality

At the default availability (about 15.5 h a week, 14 h of it planned), the three tracks need roughly 430 hours: DSA about 252 h, Python about 102 h and System Design about 75 h. That doesn't fit between 02 Dec 2026 and 02 Mar 2027. The app shows the conflict instead of hiding it. With the default settings, about 211 of the 455 DSA questions fit before the end date, and all tracks finish around late July 2027. To finish sooner, extend the end date, add study time or shift the priorities in Plan settings.

The time estimates are first-pass values. Adjust them in `src/features/dsa/utils/estimates.ts`, `src/features/python/data/curriculum.ts` and `src/features/system-design/schedule.ts`.

## Structure

```
src/
  App.tsx                         # header (tabs, streak badge, theme toggle), hash routing
  components/                     # Modal, ConfirmProvider, Tabs, ProgressBar, TopicProgressList, FilterToolbar
  lib/
    scheduler.ts                  # capacity-based multi-track scheduler + diffing (unit-tested)
    streak.ts                     # streak calculation (unit-tested)
    dates.ts, storage.ts, status.ts, scheduling.ts, useToday.ts
  theme/                          # useTheme + ThemeToggle
  features/plan/
    catalog.ts                    # all tasks of all tracks, with estimates
    planModel.ts                  # persisted settings, migrations, change operations (unit-tested)
    LearningPlanContext.tsx       # state, schedule, progress, streaks
    ScheduleControls.tsx          # Plan settings (pending edits + confirmation)
    Reschedule.tsx, DateChip.tsx  # module / sub-module / task date editing
    ChangePreview.tsx, PlanChangeDialog.tsx
    TrackOverview.tsx, TrackTodayPanel.tsx, useTrackView.ts, DailyPlanner.tsx
  features/dsa/                   # A2Z sheet data, estimates, DSA tab
  features/python/                # Python curriculum and tab
  features/system-design/         # roadmap, problems, SD tab
  features/streak/                # streak badge + panel (calendar heatmap)
  styles/global.css               # design tokens, light/dark themes, responsive layout
```

### Storage keys (versioned; older data is migrated automatically)

| Key | Contents |
| --- | --- |
| `dsa-for-interview:plan:v2` | dates, study time, priorities, buffer, custom dates, completed-history pins |
| `dsa-for-interview:a2z-progress:v1` | DSA completions `{ id: completionDate }` (v2 format inside) |
| `dsa-for-interview:python-progress:v1` | Python completions |
| `dsa-for-interview:system-design-progress:v1` | System Design completions |
| `dsa-for-interview:streak:v1` | best streak ever |
| `dsa-for-interview:theme` | `light` or `dark` |

Older keys (`plan-dates:v1`, and array-style completion lists) are read for migration and never deleted. Completions saved before completion dates were recorded keep their ticks but don't count toward streaks.

The System Design roadmap's structure is inspired by
[Grokking the System Design Interview](https://www.educative.io/courses/grokking-the-system-design-interview);
all lesson text, problems and Python content are original.
