import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, SearchIcon } from '@/components/ui'

export default function HeroSearch({ specialties }) {
  const navigate = useNavigate()
  const [specialty, setSpecialty] = useState('')
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (specialty) params.set('specialty', specialty)
    if (name.trim()) params.set('q', name.trim())
    navigate(`/doctors${params.size ? `?${params}` : ''}`)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex flex-wrap gap-2 rounded-[1.25rem] border border-slate-200 bg-white p-2.5 shadow-search"
    >
      <label className="flex flex-[1_1_9rem] flex-col gap-0.5 rounded-field bg-slate-50 px-3.5 py-2">
        <span className="text-xs font-semibold text-slate-500">Specialty</span>
        <select
          value={specialty}
          onChange={(event) => setSpecialty(event.target.value)}
          className="bg-transparent text-[0.9375rem] font-semibold outline-none"
        >
          <option value="">Any specialty</option>
          {specialties.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-[1_1_9rem] flex-col gap-0.5 rounded-field bg-slate-50 px-3.5 py-2">
        <span className="text-xs font-semibold text-slate-500">Doctor name</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Dr. Nour"
          className="bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:text-slate-400"
        />
      </label>
      <Button type="submit" size="lg" className="min-h-14 flex-none">
        <SearchIcon size={18} strokeWidth={2.4} />
        Search
      </Button>
    </form>
  )
}
