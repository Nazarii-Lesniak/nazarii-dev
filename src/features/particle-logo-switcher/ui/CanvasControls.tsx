'use client';

import { useTranslations } from 'next-intl';
import { type CSSProperties, useId } from 'react';

export interface CanvasConfig {
  radiusPct: number;
  speedPct: number;
  particleScale: number;
  explosionPct: number;
}

export interface CanvasControlsProps {
  config: CanvasConfig;
  onChange: (next: CanvasConfig) => void;
}

interface SliderSpec {
  key: keyof CanvasConfig;
  labelKey: 'sliderRadius' | 'sliderSpeed' | 'sliderParticles' | 'sliderExplosion';
  min: number;
  max: number;
  step: number;
  formatValue: (value: number) => string;
}

const SLIDER_SPECS: readonly SliderSpec[] = [
  {
    key: 'radiusPct',
    labelKey: 'sliderRadius',
    min: 10,
    max: 100,
    step: 1,
    formatValue: (v) => `${v}%`,
  },
  {
    key: 'speedPct',
    labelKey: 'sliderSpeed',
    min: 10,
    max: 100,
    step: 1,
    formatValue: (v) => `${v}%`,
  },
  {
    key: 'particleScale',
    labelKey: 'sliderParticles',
    min: 1,
    max: 10,
    step: 0.5,
    formatValue: (v) => `${v}x`,
  },
  {
    key: 'explosionPct',
    labelKey: 'sliderExplosion',
    min: 10,
    max: 100,
    step: 1,
    formatValue: (v) => `${v}%`,
  },
];

export function CanvasControls({ config, onChange }: CanvasControlsProps) {
  const t = useTranslations('hero');
  const baseId = useId();

  return (
    <div className="grid grid-cols-2 gap-px border border-hairline bg-hairline">
      {SLIDER_SPECS.map((spec) => {
        const value = config[spec.key];
        const formatted = spec.formatValue(value);
        const inputId = `${baseId}-${spec.key}`;
        const sliderStyle = {
          '--attr-min': spec.min,
          '--attr-max': spec.max,
          '--control-value': value,
        } as CSSProperties;

        return (
          <div key={spec.key} className="flex flex-col gap-1 bg-surface/85 px-3 py-2">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase">
              <label htmlFor={inputId} className="text-muted">
                {t(spec.labelKey)}
              </label>
              <span className="tabular-nums text-ink">{formatted}</span>
            </div>
            <input
              id={inputId}
              type="range"
              min={spec.min}
              max={spec.max}
              step={spec.step}
              value={value}
              aria-valuetext={formatted}
              style={sliderStyle}
              onChange={(event) =>
                onChange({
                  ...config,
                  [spec.key]: Number(event.currentTarget.value),
                })
              }
              className="portfolio-slider"
            />
          </div>
        );
      })}
    </div>
  );
}
