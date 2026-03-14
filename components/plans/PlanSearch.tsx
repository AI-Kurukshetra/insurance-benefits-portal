"use client"

import { useState } from 'react'

const INDIA_STATES = [
  'All',
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry'
]

export default function PlanSearch({ query, setQuery, state, setState }:{
  query: string;
  setQuery: (v:string)=>void;
  state: string;
  setState: (s:string)=>void;
}){
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1">
        <label className="sr-only">Search plans</label>
        <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search plans, e.g. dental, vision, life" className="w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm" />
      </div>

      <div className="mt-2 sm:mt-0 sm:ml-4">
        <label className="sr-only">State</label>
        <div className="relative inline-block">
          <select value={state} onChange={(e)=>setState(e.target.value)} className="rounded-md border border-slate-200 bg-white px-3 py-2">
            {INDIA_STATES.map((s)=> <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}
