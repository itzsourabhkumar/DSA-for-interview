import { formatLong } from '../../lib/dates';
import { diffSchedules, requiredEndDate, type ScheduleResult } from '../../lib/scheduler';
import { TRACK_LABEL, TRACKS } from './catalog';

interface ChangePreviewProps {
  before: ScheduleResult;
  after: ScheduleResult;
  /** Track the user is changing; other tracks moving is called out explicitly. */
  focusTrack?: string;
}

function shiftText(min: number, max: number): string {
  if (max > 0 && min < 0) return `${-min} days earlier to ${max} days later`;
  if (max > 0) return `up to ${max} day${max === 1 ? '' : 's'} later`;
  if (min < 0) return `up to ${-min} day${min === -1 ? '' : 's'} earlier`;
  return 'same day, different sessions';
}

/** Side-by-side summary of what a proposed change does to each track. */
export function ChangePreview({ before, after, focusTrack }: ChangePreviewProps) {
  const diff = diffSchedules(before, after, TRACKS);
  const changed = TRACKS.filter(
    (t) => diff[t].moved > 0 || diff[t].beyondAfter !== diff[t].beyondBefore || diff[t].finishAfter !== diff[t].finishBefore,
  );
  const beyondAfter = TRACKS.reduce((s, t) => s + diff[t].beyondAfter, 0);
  const beyondBefore = TRACKS.reduce((s, t) => s + diff[t].beyondBefore, 0);
  const required = requiredEndDate(after);
  const knockOn = focusTrack ? changed.filter((t) => t !== focusTrack && diff[t].moved > 0) : [];

  return (
    <div className="preview">
      {changed.length === 0 ? (
        <p className="preview__none">No task dates change.</p>
      ) : (
        <div className="preview__table-wrap">
          <table className="preview__table">
            <thead>
              <tr>
                <th scope="col">Track</th>
                <th scope="col">Tasks moved</th>
                <th scope="col">Last task due</th>
                <th scope="col">After end date</th>
              </tr>
            </thead>
            <tbody>
              {TRACKS.map((t) => {
                const d = diff[t];
                const finishChanged = d.finishAfter !== d.finishBefore;
                return (
                  <tr key={t} className={changed.includes(t) ? '' : 'is-unchanged'}>
                    <th scope="row">{TRACK_LABEL[t]}</th>
                    <td>
                      {d.moved === 0 ? (
                        <span className="muted">None</span>
                      ) : (
                        <>
                          {d.moved}
                          <span className="preview__sub">{shiftText(d.minShiftDays, d.maxShiftDays)}</span>
                        </>
                      )}
                    </td>
                    <td>
                      {finishChanged ? (
                        <>
                          <s className="muted">{d.finishBefore ? formatLong(d.finishBefore) : '—'}</s>
                          <span className="preview__arrow" aria-label="becomes">
                            →
                          </span>
                          <strong>{d.finishAfter ? formatLong(d.finishAfter) : '—'}</strong>
                        </>
                      ) : (
                        <span>{d.finishAfter ? formatLong(d.finishAfter) : '—'}</span>
                      )}
                    </td>
                    <td>
                      {d.beyondAfter !== d.beyondBefore ? (
                        <>
                          <s className="muted">{d.beyondBefore}</s>
                          <span className="preview__arrow" aria-label="becomes">
                            →
                          </span>
                          <strong className={d.beyondAfter > d.beyondBefore ? 'text-warning' : 'text-success'}>
                            {d.beyondAfter}
                          </strong>
                        </>
                      ) : (
                        d.beyondAfter
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {knockOn.length > 0 && (
        <p className="callout callout--info">
          <span>
            Knock-on effect: {knockOn.map((t) => TRACK_LABEL[t]).join(' and ')} also shift
            {knockOn.length === 1 ? 's' : ''} slightly. When a track finishes, its study time is shared with the
            others, so changing when {focusTrack ? TRACK_LABEL[focusTrack as keyof typeof TRACK_LABEL] : 'a track'}{' '}
            finishes changes that hand-over date. Dates inside your plan range are not affected unless shown above.
          </span>
        </p>
      )}

      {beyondAfter > 0 && changed.length > 0 && (
        <div className="callout callout--warning preview__conflict" role="note">
          <span>
            <strong>Scheduling conflict:</strong> {beyondAfter} task{beyondAfter === 1 ? '' : 's'}{' '}
            {beyondAfter > beyondBefore ? `(${beyondAfter - beyondBefore} more than now) ` : ''}
            {beyondAfter === 1 ? 'does' : 'do'} not fit before your end date at your current study time. Nothing is
            dropped: {beyondAfter === 1 ? 'it stays' : 'they stay'} in order and{' '}
            {beyondAfter === 1 ? 'is' : 'are'} marked &ldquo;After end date&rdquo;.
            {required && (
              <>
                {' '}
                To fit everything, extend the end date to <strong>{formatLong(required)}</strong> or add study time in
                Plan settings.
              </>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
