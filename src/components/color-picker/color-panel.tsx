/** The panel of `ColorPicker`: the area, the hue and opacity bars, the hex text and the swatches. */

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
} from "react";
import { glyph, partProps, type Translate } from "../../internal";
import type { PartClassNames, PartSlotProps } from "../../types";
import { hexToHsva, hsvaToHex, normalizeHex, type Hsva } from "./color";
import type { ColorPickerPart, ColorSwatch } from "./color-picker.types";

/** Not in the types of the DOM yet. */
type EyeDropperWindow = Window & {
  EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
};

export interface ColorPanelProps {
  value: string | null;
  alpha: boolean;
  swatches: readonly (string | ColorSwatch)[];
  swatchesOnly: boolean;
  clearable: boolean;
  disabled: boolean;
  /** Shows the colour without a way to change it. */
  readOnly: boolean;
  /** `settled` is false in the middle of a drag. */
  onPick: (value: string | null, settled: boolean) => void;
  /** Ends a drag that is still going on, at the colour it is at. */
  onSettle: () => void;
  classNames: PartClassNames<ColorPickerPart> | undefined;
  slotProps: PartSlotProps<ColorPickerPart> | undefined;
  t: Translate;
}

const START: Hsva = { h: 0, s: 0, v: 1, a: 1 };
const unit = (value: number): number => Math.min(1, Math.max(0, value));
const percent = (value: number): number => Math.round(value * 100);

export function ColorPanel({
  value,
  alpha,
  swatches,
  swatchesOnly,
  clearable,
  disabled: isDisabled,
  readOnly,
  onPick,
  onSettle,
  classNames,
  slotProps,
  t,
}: ColorPanelProps): ReactElement {
  const disabled = isDisabled || readOnly;
  const part = (name: ColorPickerPart) =>
    partProps(name, `uir-color-picker__${name}`, classNames, slotProps);
  /*
   * Black has no hue and grey has no saturation, so hex text forgets where the thumbs were. The last position
   * is kept for as long as it stands for the same colour.
   */
  const [position, setPosition] = useState<Hsva>(() => (value ? hexToHsva(value) : START));
  const color = value === null || hsvaToHex(position) === value ? position : hexToHsva(value);
  const [draft, setDraft] = useState<string | null>(null);

  const place = (next: Hsva, settled: boolean): void => {
    setPosition(next);
    setDraft(null);
    onPick(hsvaToHex(next), settled);
  };
  const pick = (hex: string | null): void => {
    setDraft(null);
    if (hex !== null) setPosition(hexToHsva(hex));
    onPick(hex, true);
  };

  const areaRef = useRef<HTMLDivElement>(null);
  const live = useRef({ color, place, onSettle });
  useEffect(() => {
    live.current = { color, place, onSettle };
  });
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stopDrag.current?.();
      live.current.onSettle();
    },
    []
  );

  const startDrag = (event: PointerEvent<HTMLDivElement>): void => {
    const area = areaRef.current;
    const view = area?.ownerDocument.defaultView;
    if (disabled || event.button !== 0 || area === null || !view) return;
    event.preventDefault();
    area.focus({ preventScroll: true });
    stopDrag.current?.();
    const pointer = event.pointerId;
    const at = (point: { clientX: number; clientY: number }): Hsva => {
      const box = area.getBoundingClientRect();
      return {
        ...live.current.color,
        s: unit((point.clientX - box.left) / (box.width || 1)),
        v: 1 - unit((point.clientY - box.top) / (box.height || 1)),
      };
    };
    let latest = at(event);
    live.current.place(latest, false);
    const move = (next: globalThis.PointerEvent): void => {
      if (next.pointerId !== pointer) return;
      latest = at(next);
      live.current.place(latest, false);
    };
    const end = (next: globalThis.PointerEvent): void => {
      if (next.pointerId !== pointer) return;
      stop();
      live.current.place(latest, true);
    };
    const stop = (): void => {
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", end);
      view.removeEventListener("pointercancel", end);
      stopDrag.current = null;
    };
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
    stopDrag.current = stop;
  };

  const handleAreaKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;
    const by = event.shiftKey ? 0.1 : 0.01;
    const moves: Record<string, Partial<Hsva>> = {
      ArrowLeft: { s: unit(color.s - by) },
      ArrowRight: { s: unit(color.s + by) },
      ArrowUp: { v: unit(color.v + by) },
      ArrowDown: { v: unit(color.v - by) },
      Home: { s: 0 },
      End: { s: 1 },
      PageUp: { v: 1 },
      PageDown: { v: 0 },
    };
    const change = moves[event.key];
    if (change === undefined) return;
    event.preventDefault();
    place({ ...color, ...change }, true);
  };

  const commitDraft = (): void => {
    if (draft === null) return;
    const hex = normalizeHex(draft, alpha);
    if (draft.trim() === "" && clearable) pick(null);
    else if (hex !== null) pick(hex);
    else setDraft(null);
  };

  const [canPickScreen, setCanPickScreen] = useState(false);
  useEffect(() => setCanPickScreen("EyeDropper" in window), []);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const pickFromScreen = (): void => {
    const { EyeDropper } = window as EyeDropperWindow;
    if (EyeDropper === undefined) return;
    new EyeDropper().open().then(
      ({ sRGBHex }) => {
        const hex = normalizeHex(sRGBHex, false);
        if (hex !== null && mounted.current) pick(hex);
      },
      /* Escape gives up on it, which is no error. */
      () => undefined
    );
  };

  const opaque = hsvaToHex({ ...color, a: 1 });
  const bar = (name: "hue" | "alpha") => ({
    ...partProps(name, "uir-color-picker__bar", classNames, slotProps, `uir-color-picker__${name}`),
    type: "range" as const,
    disabled,
    dir: "ltr",
    "aria-label": t(name === "hue" ? "colorPicker.hue" : "colorPicker.alpha"),
    onPointerUp: onSettle,
    onPointerCancel: onSettle,
    onKeyUp: onSettle,
    onBlur: onSettle,
  });

  return (
    <div
      {...part("panel")}
      style={
        {
          ...slotProps?.panel?.style,
          "--_hue": hsvaToHex({ h: color.h, s: 1, v: 1, a: 1 }),
          "--_opaque": opaque,
          "--_color": hsvaToHex(color),
        } as CSSProperties
      }
    >
      {swatchesOnly ? null : (
        <>
          {/* Hue and brightness run the same way in every language, as they do in a picture. */}
          <div
            {...part("area")}
            ref={areaRef}
            dir="ltr"
            role="slider"
            tabIndex={disabled ? undefined : 0}
            aria-label={t("colorPicker.area")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent(color.s)}
            aria-valuetext={t("colorPicker.areaValue", {
              saturation: percent(color.s),
              brightness: percent(color.v),
            })}
            aria-disabled={disabled || undefined}
            onPointerDown={startDrag}
            onKeyDown={handleAreaKey}
          >
            <span
              {...part("thumb")}
              style={{
                ...slotProps?.thumb?.style,
                left: `${color.s * 100}%`,
                top: `${(1 - color.v) * 100}%`,
              }} /* uir-css-disable: a colour plane does not mirror */
            />
          </div>
          <input
            {...bar("hue")}
            min={0}
            max={359}
            value={Math.round(color.h) % 360}
            aria-valuetext={t("colorPicker.hueValue", { degrees: Math.round(color.h) % 360 })}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              place({ ...color, h: Number(event.target.value) }, false)
            }
          />
          {alpha ? (
            <input
              {...bar("alpha")}
              min={0}
              max={100}
              value={percent(color.a)}
              aria-valuetext={`${percent(color.a)}%`}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                place({ ...color, a: Number(event.target.value) / 100 }, false)
              }
            />
          ) : null}
          <div className="uir-color-picker__row">
            <span className="uir-color-picker__preview" aria-hidden="true" data-large="" />
            <input
              {...part("input")}
              type="text"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              disabled={isDisabled}
              readOnly={readOnly}
              aria-label={t("colorPicker.hex")}
              placeholder="#000000"
              value={draft ?? value ?? ""}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitDraft}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.key !== "Enter") return;
                event.preventDefault();
                commitDraft();
              }}
            />
            {canPickScreen ? (
              <button
                {...part("eyedropper")}
                type="button"
                disabled={disabled}
                aria-label={t("colorPicker.eyedropper")}
                title={t("colorPicker.eyedropper")}
                onClick={pickFromScreen}
              >
                {glyph("dropper")}
              </button>
            ) : null}
          </div>
        </>
      )}
      {swatches.length > 0 ? (
        <div {...part("swatches")} role="group" aria-label={t("colorPicker.swatches")}>
          {swatches.map((entry) => {
            const swatch: ColorSwatch = typeof entry === "string" ? { value: entry } : entry;
            const hex = normalizeHex(swatch.value, true) ?? swatch.value;
            const chosen = hex === value;
            return (
              <button
                {...part("swatch")}
                key={swatch.value}
                type="button"
                disabled={disabled}
                aria-label={swatch.label ?? hex}
                title={swatch.label ?? hex}
                aria-pressed={chosen}
                style={{ ...slotProps?.swatch?.style, "--_color": hex } as CSSProperties}
                data-light={hexToHsva(hex).v > 0.7 && hexToHsva(hex).s < 0.6 ? "" : undefined}
                onClick={() => pick(hex)}
              >
                {chosen ? glyph("check") : null}
              </button>
            );
          })}
        </div>
      ) : null}
      {clearable ? (
        <button
          type="button"
          disabled={disabled || value === null}
          className="uir-color-picker__clear"
          onClick={() => pick(null)}
        >
          {t("colorPicker.clear")}
        </button>
      ) : null}
    </div>
  );
}
