import { useState } from 'react'
import { formatShortDate, today } from '@/lib/dates'
import { Button, CalendarIcon, Modal, Panel, TextField, TrashIcon } from '@/components/ui'

function TimeOffForm({ onAdd, onClose }) {
  const [form, setForm] = useState({ label: '', from: today(), to: today() })
  const invalid = !form.label.trim() || !form.from || !form.to || form.to < form.from

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (invalid) return
        onAdd({ label: form.label.trim(), from: form.from, to: form.to })
        onClose()
      }}
      className="flex flex-col gap-4"
    >
      <TextField
        label="Name"
        placeholder="e.g. Conference"
        value={form.label}
        onChange={(event) => setForm({ ...form, label: event.target.value })}
      />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label="From"
          type="date"
          min={today()}
          value={form.from}
          onChange={(event) => setForm({ ...form, from: event.target.value })}
        />
        <TextField
          label="To"
          type="date"
          min={form.from}
          value={form.to}
          error={form.to < form.from ? 'End date must be after the start' : undefined}
          onChange={(event) => setForm({ ...form, to: event.target.value })}
        />
      </div>
      <div className="flex justify-end gap-2.5">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        <Button type="submit" disabled={invalid}>
          Add time off
        </Button>
      </div>
    </form>
  )
}

export default function TimeOffCard({ periods, onChange }) {
  const [adding, setAdding] = useState(false)

  return (
    <Panel className="flex flex-col gap-3 p-5.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[1.0625rem] font-bold">Time off</h2>
        <Button variant="link" onClick={() => setAdding(true)}>
          + Add
        </Button>
      </div>
      {periods.length === 0 && <p className="text-sm text-slate-500">No time off planned.</p>}
      {periods.map((period, index) => (
        <div
          key={period.id ?? index}
          className="flex items-center gap-3 rounded-field border border-orange-200 bg-orange-50 px-3.5 py-3"
        >
          <CalendarIcon size={20} className="text-orange-700" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{period.label}</p>
            <p className="text-small text-orange-800">
              {formatShortDate(period.from)} – {formatShortDate(period.to)} · no bookings
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(periods.filter((_, i) => i !== index))}
            aria-label={`Remove ${period.label}`}
            className="flex size-9 items-center justify-center rounded-control text-orange-800 hover:bg-orange-100"
          >
            <TrashIcon size={16} />
          </button>
        </div>
      ))}
      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add time off"
        description="Patients cannot book these days."
      >
        <TimeOffForm onAdd={(period) => onChange([...periods, period])} onClose={() => setAdding(false)} />
      </Modal>
    </Panel>
  )
}
