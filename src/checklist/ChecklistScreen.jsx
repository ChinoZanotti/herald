import { useCallback, useState } from 'react'
import AboutSheet from '../about/AboutSheet.jsx'
import {
  BOXES,
  BottomBar,
  Button,
  ChecklistSection,
  Progress,
  Screen,
  ScreenTitle,
  SegmentedControl,
  ToastRegion,
  TopBar,
} from '../design-system'
import { preventKeyRepeat } from '../game/tapGuard.js'
import { LONG_TOAST_MS } from '../toast.js'
import { checklistSections, countSteps, defaultCommons, setupLine, stepsChangedBy } from './checklist.js'
import { COMMONS, chooseCommons, clearSteps, doneSteps, markStep, unmarkSteps } from './checklistState.js'
import SetupStep from './SetupStep.jsx'

const COMMONS_OPTIONS = COMMONS.map((value) => ({ value, label: BOXES[value].label }))

// Pasos para preparar la mesa, según la partida (`setup`, ver checklist.js). `checklist` es lo marcado y
// `onChange(change)` lo cambia: recibe una función del actual al nuevo. `notify` muestra un aviso.
export default function ChecklistScreen({
  setup,
  checklist,
  saved,
  toast,
  onDismissToast,
  notify,
  onChange,
  onDone,
  onBack,
}) {
  const [aboutOpen, setAboutOpen] = useState(false)
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const sections = checklistSections(setup)
  const marked = doneSteps(checklist)
  const { done, total } = countSteps(sections.flatMap(({ steps }) => steps), checklist)
  const commons = setup.commons ?? defaultCommons(setup.filters)
  // Se abre en lo que falta. Después, cada sección queda como la dejó la persona.
  const [firstOpen] = useState(
    () => sections.find(({ steps }) => steps.some(({ id }) => !marked.includes(id)))?.id,
  )

  // Lo que borra tildes avisa, con "Undo".
  const changeWithUndo = (change, message) => {
    const previous = checklist
    onChange(change)
    notify({
      icon: 'check',
      message,
      duration: LONG_TOAST_MS,
      actionLabel: 'Undo',
      onAction: () => {
        onChange(() => previous)
        notify({ icon: 'check', message: 'Checks restored' })
      },
    })
  }

  const selectCommons = (value) => {
    const changed = stepsChangedBy(setup, value)
    const change = (current) => unmarkSteps(chooseCommons(current, value), changed)
    if (doneSteps(change(checklist)).length < marked.length) {
      changeWithUndo(change, 'Changed steps unchecked')
      return
    }
    onChange(change)
    // Deshacer algo anterior pisaría esta elección.
    if (toast) onDismissToast()
  }

  const mark = (id, checked) => {
    onChange((current) => markStep(current, id, checked))
    // Deshacer algo anterior pisaría este tilde.
    if (toast) onDismissToast()
  }

  return (
    <Screen
      toastSpace
      topBar={
        <TopBar onBack={onBack}>
          <Button variant="icon" icon="info" label="About" aria-haspopup="dialog" onClick={() => setAboutOpen(true)} />
        </TopBar>
      }
      toast={<ToastRegion toast={toast} onDismiss={onDismissToast} paused={aboutOpen} />}
      bottomBar={
        <BottomBar wrap>
          <Button
            icon="undo"
            // Sin `disabled`: se apaga al tocarlo y perdería el foco.
            aria-disabled={done === 0}
            onClick={() => done > 0 && changeWithUndo(clearSteps, 'Checklist cleared')}
            onKeyDown={preventKeyRepeat}
          >
            Clear all
          </Button>
          <Button variant="primary" block onClick={onDone} onKeyDown={preventKeyRepeat}>
            Done
          </Button>
        </BottomBar>
      }
    >
      <div className="h-stack">
        <ScreenTitle focusOnMount documentTitle="Setup checklist">
          Setup checklist
        </ScreenTitle>
        <p className="h-muted type-small">{setupLine(setup)}</p>
        <Progress left={done} total={total} label="Steps done" text={`${done} of ${total} done`} />
      </div>
      {sections.map(({ id, icon, title, steps }) => (
        <ChecklistSection
          key={id}
          icon={icon}
          title={title}
          {...countSteps(steps, checklist)}
          defaultOpen={id === firstOpen}
          top={
            id === 'commons' && (
              <SegmentedControl
                legend="Which Commons cards are you using?"
                options={COMMONS_OPTIONS}
                value={commons}
                onChange={selectCommons}
              />
            )
          }
        >
          {steps.map((step) => (
            <SetupStep
              key={step.id}
              step={step}
              checked={marked.includes(step.id)}
              onChange={(checked) => mark(step.id, checked)}
            />
          ))}
        </ChecklistSection>
      ))}

      {aboutOpen && <AboutSheet saved={saved} onClose={closeAbout} />}
    </Screen>
  )
}
