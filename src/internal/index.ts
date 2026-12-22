/**
 * Internal utilities barrel.
 *
 * Nothing in `src/internal` is part of the public API. It may change in any
 * release without a deprecation cycle. Components import from here so that a
 * utility's public surface stays under our control.
 */

export { cx, uirName, PREFIX, type ClassValue } from "./classnames";
export { composeHandlers, type ComposeOptions, type CancellableEvent } from "./compose-handlers";
export { composeRefs, type PossibleRef } from "./compose-refs";
export { useControllableState, type ControllableState } from "./use-controllable-state";
export {
  useDirection,
  readDirection,
  portalDirection,
  opposite,
  type Direction,
} from "./use-direction";
export { useIsomorphicLayoutEffect, useMediaQuery, isBrowser } from "./use-media-query";
export {
  Portal,
  useScrollLock,
  useDismiss,
  useAnchorInView,
  useRepositionOnChange,
} from "./overlay";
export {
  computeOverlayPosition,
  resolvePlacement,
  type PositionedOverlay,
  type OverlayPlacement,
  type ComputePositionOptions,
} from "./positioning";
export {
  useFocusTrap,
  useRovingFocus,
  getTabbableElements,
  focusElement,
  FOCUSABLE_SELECTOR,
  type FocusTrapOptions,
  type RovingFocusOptions,
} from "./focus";
export {
  fractionFromPointer,
  nearestThumbIndex,
  type TrackGeometry,
  type TrackOrientation,
} from "./track";
export { partProps, type PartClassNames, type PartSlotProps } from "./slots";
export { useDefaultProps, getDefaultsContext, MemberDefaults, type DefaultsMap } from "./defaults";
export { statusGlyph } from "./status-icon";
export { isThenable } from "./thenable";
export { glyph, type GlyphName } from "./glyphs";
export { isRenderable } from "./renderable";
export { translator, type Translate } from "./translate";
export { cssLength } from "./css-length";
export { idPart } from "./id-part";
export { getFieldContext, useFieldContext, useSafeId, type FieldContextValue } from "./field";
export {
  addDays,
  addMonths,
  clampDate,
  daysInMonth,
  formatDate,
  fromISO,
  fromISOUpper,
  makeDate,
  monthNames,
  outOfRange,
  parseDate,
  sameDay,
  sameMonth,
  toISO,
  toISOMonth,
  today,
  weekdayNames,
  weekStartFor,
} from "./date";
export { CalendarPanel, type CalendarPanelProps, type CalendarView } from "./calendar-panel";
export { formatTime, fromISOTime, parseTime, toISOTime, usesHour12, type TimeFormat } from "./time";
