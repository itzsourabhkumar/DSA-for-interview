import { useMemo, type ReactNode } from 'react';
import { Modal } from '../../components/Modal';
import { ChangePreview } from './ChangePreview';
import { useLearningPlan } from './LearningPlanContext';
import { scheduleFor, type PlanSettings } from './planModel';

interface PlanChangeDialogProps {
  title: string;
  description: ReactNode;
  /** Proposed settings. Nothing is saved unless the user confirms. */
  next: PlanSettings;
  confirmLabel?: string;
  onClose: (confirmed: boolean) => void;
}

/** Confirmation for plan-wide changes: shows the impact, applies only on "Yes". */
export function PlanChangeDialog({ title, description, next, confirmLabel = 'Yes, apply', onClose }: PlanChangeDialogProps) {
  const { schedule, commit } = useLearningPlan();
  const after = useMemo(() => scheduleFor(next), [next]);

  return (
    <Modal
      title={title}
      size="lg"
      onCancel={() => onClose(false)}
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={() => onClose(false)} data-autofocus>
            No, keep current plan
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              commit(next);
              onClose(true);
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="modal__description">{description}</div>
      <ChangePreview before={schedule} after={after} />
    </Modal>
  );
}
