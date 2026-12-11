import { useState } from 'react'
import {
  COMMON_STRENGTHS_MG_PER_ML,
  UNITS_PER_ML,
  computeDrawVolume,
  formatMl,
  formatUnits,
} from '../../lib/draw-volume'

interface Props {
  amountMg: number;
  strength: number | undefined;
  onChange: (strength: number | undefined) => void;
}

function isCommon(n: number | undefined): boolean {
  return n != null && COMMON_STRENGTHS_MG_PER_ML.some(s => Math.abs(s - n) < 1e-6)
}

export function SolutionStrength({ amountMg, strength, onChange }: Props) {
  // Raw text for the custom field so trailing decimals survive while typing
  const [rawCustom, setRawCustom] = useState(
    strength != null && !isCommon(strength) ? String(strength) : ''
  )

  const draw = computeDrawVolume(amountMg, strength)

  function pick(s: number) {
    setRawCustom('')
    // Tapping the selected chip clears it
    onChange(strength != null && Math.abs(strength - s) < 1e-6 ? undefined : s)
  }

  function handleCustom(raw: string) {
    if (raw !== '' && !/^\d*\.?\d{0,2}$/.test(raw)) return
    setRawCustom(raw)
    const n = parseFloat(raw)
    onChange(Number.isFinite(n) && n > 0 ? n : undefined)
  }

  return (
    <div className="mb-5">
      <div className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-2">
        Solution Strength <span className="normal-case tracking-normal font-normal">(optional)</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-2">
        {COMMON_STRENGTHS_MG_PER_ML.map(s => {
          const selected = rawCustom === '' && strength != null && Math.abs(strength - s) < 1e-6
          return (
            <button
              key={s}
              onClick={() => pick(s)}
              className={`min-h-11 px-4 rounded-full border text-sm font-medium tabular-nums transition-colors ${
                selected
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'border-border text-text-secondary hover:bg-surface-alt'
              }`}
            >
              {s}
            </button>
          )
        })}
        <div className="flex items-baseline gap-1">
          <input
            type="text"
            inputMode="decimal"
            value={rawCustom}
            onChange={e => handleCustom(e.target.value)}
            placeholder="Other"
            aria-label="Custom strength in mg per mL"
            className="w-20 min-h-11 px-3 text-sm font-mono tabular-nums bg-surface-alt border border-border rounded-full outline-none focus:border-primary-400 text-text text-center"
          />
          <span className="text-sm text-text-secondary">mg/mL</span>
        </div>
      </div>

      {draw && (
        <div
          className="bg-primary-50 border border-primary-200 rounded-xl p-3"
          data-testid="draw-volume"
        >
          <div className="text-[10px] uppercase tracking-wider text-text-secondary font-medium">
            Draw
          </div>
          <div className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-text">
            {formatUnits(draw.units)}
            <span className="text-xs text-text-secondary font-normal ml-1">units</span>
            <span className="text-text-secondary font-normal mx-2">·</span>
            {formatMl(draw.ml)}
            <span className="text-xs text-text-secondary font-normal ml-1">mL</span>
          </div>
          <div className="mt-1 text-xs text-text-secondary">
            {amountMg}mg at {strength} mg/mL · units are for a U-100 syringe
          </div>
          {draw.units > UNITS_PER_ML && (
            <div className="mt-1 text-xs font-medium text-red-500">
              More than a full 1 mL (100 unit) syringe — check the strength.
            </div>
          )}
        </div>
      )}
      {!draw && strength != null && (
        <div className="text-xs text-text-secondary">Enter a dose amount to see how much to draw.</div>
      )}
    </div>
  )
}
