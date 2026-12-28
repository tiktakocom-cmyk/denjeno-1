import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  MATERIALS,
  METERS,
  RATE_RANGE_TEXT,
  RATE_PER_METER,
  TIERS,
  clampMeters,
  estimate,
  estimateWhatsAppUrl,
  type MaterialValue,
  type TierValue,
} from "../content/pricing";
import { ESTIMATOR, QUESTIONS } from "../content/site";
import { toFa } from "../lib/format";
import { cn } from "../utils/cn";
import { Minus, Plus, WhatsApp } from "./Icons";
import { SiteLink } from "./ui";

const SPAN = METERS.max - METERS.min;
const TICKS = Array.from({ length: SPAN + 1 }, (_, index) => METERS.min + index);
const MAJOR_TICKS = new Set<number>([METERS.min, 5, 10, 15, METERS.max]);

/** The tape reads right-to-left, so "left" means more metres. */
const KEY_STEPS: Record<string, number> = {
  ArrowLeft: 1,
  ArrowUp: 1,
  ArrowRight: -1,
  ArrowDown: -1,
  PageUp: 5,
  PageDown: -5,
};

const stepButton =
  "grid size-11 place-items-center rounded-full border border-line bg-paper text-forest transition-colors hover:border-forest hover:bg-linen disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-paper";

/** «استاندارد (یراق آرام‌بند + …)» → name on one line, the bracketed detail beneath it. */
function splitLabel(label: string): { name: string; detail?: string } {
  const match = label.match(/^(.+?)\s*\((.+)\)$/);
  return match ? { name: match[1], detail: match[2] } : { name: label };
}

type ChoiceGroupProps<T extends string> = {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Radio cards: every option stays fully readable on a phone (no clipped <select>). */
function ChoiceGroup<T extends string>({ legend, name, options, value, onChange }: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const text = splitLabel(option.label);
          return (
            <label
              key={option.value}
              className="relative flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-ink transition-colors hover:border-brass-line has-[:checked]:border-forest has-[:checked]:bg-linen has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest"
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-full border border-brass-line bg-paper after:size-2.5 after:rounded-full after:bg-forest after:opacity-0 peer-checked:border-forest peer-checked:after:opacity-100"
              />
              <span className="min-w-0">
                <span className="block text-[0.9375rem] leading-6 font-semibold">{text.name}</span>
                {text.detail ? (
                  <span className="block text-[0.8125rem] leading-5 text-ink-soft">{text.detail}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Estimator() {
  const [meters, setMeters] = useState<number>(METERS.initial);
  const [material, setMaterial] = useState<MaterialValue>(MATERIALS[0].value);
  const [tier, setTier] = useState<TierValue>(TIERS[0].value);

  const { low, high } = estimate(meters);
  const materialLabel = MATERIALS.find((option) => option.value === material)?.label ?? MATERIALS[0].label;
  const tierLabel = TIERS.find((option) => option.value === tier)?.label ?? TIERS[0].label;
  const metersText = `${toFa(meters)} ${ESTIMATOR.metersUnit}`;

  const moveFromPointer = (event: PointerEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const { right, width } = input.getBoundingClientRect();
    // Read the same thumb width used by the ticks and marker (including rem scaling).
    const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const thumbWidth = parseFloat(getComputedStyle(input).getPropertyValue("--thumb")) * rootFont;
    const fraction = (right - event.clientX - thumbWidth / 2) / Math.max(1, width - thumbWidth);
    setMeters(clampMeters(Math.round(METERS.min + fraction * SPAN)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setMeters(event.key === "Home" ? METERS.min : METERS.max);
      return;
    }
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    setMeters((value) => clampMeters(value + step));
  };

  return (
    <section
      id={QUESTIONS.estimate.id}
      aria-labelledby="estimator-title"
      className="border-b border-line bg-linen py-14 md:py-20"
    >
      <div className="shell">
        <div className="max-w-3xl">
          <p className="eyebrow">{ESTIMATOR.eyebrow}</p>
          <h2 id="estimator-title" className="h-section mt-3">
            {QUESTIONS.estimate.text}
          </h2>
          <p className="answer mt-4">
            {ESTIMATOR.answerBeforeLink}
            <SiteLink
              href={ESTIMATOR.guideLink.href}
              className="font-semibold text-forest underline decoration-brass-line underline-offset-[0.375rem] hover:decoration-forest"
            >
              {ESTIMATOR.guideLink.label}
            </SiteLink>
            {ESTIMATOR.answerAfterLink}
          </p>
        </div>

        <div className="mt-10 grid overflow-hidden rounded-3xl border border-line bg-paper lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* Inputs */}
          <div className="p-5 sm:p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <label htmlFor="est-meters" className="text-[0.9375rem] leading-7 font-bold text-ink">
                {ESTIMATOR.metersLabel}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={ESTIMATOR.decrease}
                  disabled={meters <= METERS.min}
                  onClick={() => setMeters((value) => clampMeters(value - 1))}
                  className={stepButton}
                >
                  <Minus className="size-4" />
                </button>
                <span
                  id="est-meters-val"
                  className="min-w-[7rem] text-center font-display text-[1.75rem] leading-none text-forest"
                >
                  {metersText}
                </span>
                <button
                  type="button"
                  aria-label={ESTIMATOR.increase}
                  disabled={meters >= METERS.max}
                  onClick={() => setMeters((value) => clampMeters(value + 1))}
                  className={stepButton}
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div dir="rtl" className="tape mt-4" style={{ "--f": (meters - METERS.min) / SPAN } as CSSProperties}>
              <div className="tape-fill" />
              <div aria-hidden="true">
                {TICKS.map((value) => (
                  <div
                    key={value}
                    className="tape-tick"
                    data-major={MAJOR_TICKS.has(value)}
                    style={{ "--t": (value - METERS.min) / SPAN } as CSSProperties}
                  >
                    {MAJOR_TICKS.has(value) ? <span>{toFa(value)}</span> : null}
                    <i />
                  </div>
                ))}
              </div>
              <div className="tape-marker" />
              <input
                id="est-meters"
                data-rate-min={RATE_PER_METER.min}
                data-rate-max={RATE_PER_METER.max}
                className="tape-input"
                type="range"
                min={METERS.min}
                max={METERS.max}
                step={1}
                value={meters}
                onChange={(event) => setMeters(clampMeters(Number(event.target.value)))}
                onPointerDown={(event) => {
                  if (!event.isPrimary || event.button !== 0) return;
                  event.preventDefault();
                  event.currentTarget.focus({ preventScroll: true });
                  event.currentTarget.setPointerCapture(event.pointerId);
                  moveFromPointer(event);
                }}
                onPointerMove={(event) => {
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) moveFromPointer(event);
                }}
                onKeyDown={onKeyDown}
                aria-valuetext={metersText}
                aria-describedby="est-meters-hint"
              />
            </div>
            <p id="est-meters-hint" className="mt-3 text-sm leading-6 text-ink-soft">
              {ESTIMATOR.metersHint}
            </p>

            <div role="group" aria-labelledby="est-inquiry-title" className="mt-8 border-t border-line pt-6">
              <p id="est-inquiry-title" className="text-[0.9375rem] leading-7 font-bold text-ink">
                {ESTIMATOR.inquiryLegend}
              </p>
              <p className="mt-0.5 text-sm leading-6 text-ink-soft">{ESTIMATOR.inquiryNote}</p>
              <div className="mt-5 grid gap-5">
                <ChoiceGroup
                  legend={ESTIMATOR.materialLabel}
                  name="est-material"
                  options={MATERIALS}
                  value={material}
                  onChange={setMaterial}
                />
                <ChoiceGroup
                  legend={ESTIMATOR.tierLabel}
                  name="est-tier"
                  options={TIERS}
                  value={tier}
                  onChange={setTier}
                />
              </div>
            </div>
          </div>

          {/* Result: the figure, then how to send it, then what to send with it */}
          <div className="on-dark flex flex-col justify-between gap-8 bg-forest p-6 text-white md:p-8">
            <div>
              <p className="eyebrow">{ESTIMATOR.resultLabel}</p>
              <div id="est-result" aria-live="polite" aria-atomic="true">
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span
                    id="est-amount"
                    className="font-display text-[clamp(1.625rem,5.4vw,3.5rem)] leading-[1.15] whitespace-nowrap text-brass-soft"
                  >
                    {toFa(low)} تا {toFa(high)}
                  </span>{" "}
                  <span className="text-sm sm:text-lg font-semibold whitespace-nowrap">{ESTIMATOR.unit}</span>
                </p>
                <p className="mt-3 text-sm leading-6 text-mist">
                  {metersText} × {RATE_RANGE_TEXT}
                </p>
              </div>
            </div>

            <div className="border-t border-white/15 pt-6">
              <p className="text-sm leading-7 text-white/85">{ESTIMATOR.disclaimer}</p>
              <SiteLink
                id="est-wa-link"
                href={estimateWhatsAppUrl(meters, materialLabel, tierLabel)}
                className={cn("btn btn-brass mt-5 w-full")}
              >
                <WhatsApp className="size-5" />
                {ESTIMATOR.cta}
              </SiteLink>
            </div>

            <div className="border-t border-white/15 pt-6">
              <p className="text-sm font-semibold text-brass-soft">{ESTIMATOR.sendAlongLabel}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {ESTIMATOR.sendAlong.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/20 px-3 py-1 text-[0.8125rem] leading-6 text-white/90"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
