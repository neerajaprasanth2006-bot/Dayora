import { usePreview } from '../../lib/preview-store'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

export function ResetPreviewModal({
  open,
  onClose,
  onReset,
}: {
  open: boolean
  onClose: () => void
  onReset?: () => void
}) {
  const { resetPreview } = usePreview()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset your workspace?"
      description="This clears every task, event, habit, goal and mood entry from this browser. It cannot be undone."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep my records
          </Button>
          <Button
            onClick={() => {
              resetPreview()
              onReset?.()
              onClose()
            }}
          >
            Reset workspace
          </Button>
        </>
      }
    >
      <div className="rounded-2xl border border-line/70 bg-lilac-50/50 px-4 py-3 text-[12px] leading-relaxed text-muted">
        Your profile and diary entries are kept. Tasks, events, habits and goals are removed so
        you can begin with a clean workspace.
      </div>
    </Modal>
  )
}
