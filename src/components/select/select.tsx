/**
 * Select.
 *
 * A listbox in a popover, triggered by a button.
 *
 * Roving focus rather than `aria-activedescendant`, and that is the load-bearing decision here.
 * `aria-activedescendant` keeps DOM focus on the trigger and points at the active option, which
 * sounds simpler — but the options live in a **portal**, so the activedescendant reference crosses
 * a document-position boundary that assistive technology is not required to resolve, and the
 * browser's own scrolling of the active descendant does not work across it. Moving real focus
 * into the listbox works with every assistive technology that implements the listbox pattern at
 * all, and it is what `useRovingFocus` already does for composite widgets elsewhere in this
 * library.
 *
 * The trigger is a real `<button>` and the listbox is a real `role="listbox"`, so the two halves
 * are each correct on their own terms and the trigger's `aria-expanded`/`aria-haspopup` are real
 * state rather than decoration.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import {
  composeHandlers,
  FloatingNotch,
  useSafeId,
  cx,
  foldText,
  isRenderable,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  partProps,
  useFormReset,
  useTranslator,
  withStatus,
} from "../../internal";
import { Popover } from "../popover";

/*
 * NOTE: this file deliberately does NOT import "./select.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

// The guard is imported from `select.types` because it belongs next to the union it narrows;
// `index.ts` re-exports it, so a consumer gets both from one specifier.
import {
  isOptionGroup,
  type SelectItem,
  type SelectOption,
  type SelectProps,
} from "./select.types";

/**
 * The selector that finds a Select's options.
 *
 * By role rather than by a marker attribute, because every option in a listbox has
 * `role="option"` already and adding `data-*` purely so a helper can find them would be a second
 * source of truth for what is structural.
 */
const OPTION_SELECTOR = '[role="option"]';

/**
 * The text announced for an option or group.
 *
 * `textValue` wins, because a `label` containing an element or an image produces an accessible name
 * of nothing useful. Falls back to the label when it is a string, which is the common case.
 */
function announce(node: ReactNode, explicit: string | undefined): string {
  if (explicit !== undefined) return explicit;
  return typeof node === "string" ? node : "";
}

/** One printable character, and not a shortcut or part of a composition. */
function isPrintable(event: React.KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return false;
  return [...event.key].length === 1;
}

/** Flatten options and groups into one list, remembering group membership for rendering. */
interface FlatOption {
  option: SelectOption;
  /** The group's accessible name, or `undefined` for a top-level option. */
  groupLabel?: string | undefined;
}

function flatten(items: readonly SelectItem[]): FlatOption[] {
  const out: FlatOption[] = [];

  for (const item of items) {
    if (isOptionGroup(item)) {
      for (const option of item.options) {
        out.push({ option, groupLabel: announce(item.label, item.textValue) });
      }
      continue;
    }

    out.push({ option: item });
  }

  return out;
}

/*
 * A dropdown list.
 *
 * ```html
 * <div class="uir-select" data-size data-state>
 *   <label class="uir-select__label" for>…</label>
 *   <button class="uir-select__trigger" aria-haspopup="listbox" aria-expanded="false">
 *     <span class="uir-select__value">…</span>
 *   </button>
 *   <input type="hidden" name>                only when `name` is given
 *   <div class="uir-select__helper" id>…</div>
 * </div>
 * <!-- portalled -->
 * <div class="uir-select__listbox" role="listbox" aria-labelledby>
 *   <div role="group" aria-label="…"> <div role="option">…</div> </div>
 * </div>
 * ```
 */

/**
 * A dropdown list for choosing one value, or several with `multiple`.
 *
 * **Use when** there are about five to fifteen known options and no need to type.
 *
 * **Use instead:** `Combobox` when the list is long or searched, `RadioGroup` for a few options,
 * `Menu` for actions.
 *
 * **Note:** Options are data in `options`, not children. `onValueChange` receives the value, not
 * an event.
 *
 * @example
 * ```tsx
 * import { Select } from "uireload/components/select";
 *
 * <Select
 *   label="Country"
 *   placeholder="Choose a country"
 *   options={[
 *     { value: "in", label: "India" },
 *     { value: "jp", label: "Japan" },
 *   ]}
 *   onValueChange={(value) => console.log(value)}
 * />;
 * ```
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(inProps, ref) {
  const field = useFieldContext();
  const props = useDefaultProps("Select", inProps);
  const {
    id: idProp,
    label,
    options,
    multiple = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    renderValue,
    menuMaxHeight,
    popupClassName,
    classNames,
    slotProps,
    placeholder: placeholderProp,
    clearable = false,
    loading = false,
    showSelectAll = false,
    helperText,
    reserveHelperSpace = false,
    status: statusProp,
    size = "md",
    variant = "outline",
    tone = "neutral",
    invalid = field?.invalid ?? false,
    disabled = field?.disabled ?? false,
    required = field?.required ?? false,
    fullWidth = false,
    floatingLabel = false,
    closeOnOutsidePress = true,
    closeOnSelect = !multiple,
    typeahead = true,
    typeaheadDelay = 1000,
    name,
    startAdornment,
    endAdornment,
    messages,
    className,
    style,
    onKeyDown,
    onFocus,
    onBlur,
    ...rest
  } = props;
  const t = useTranslator(messages);
  const ownStatus = invalid ? undefined : statusProp;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = withStatus(ownStatus, helperText, t);
  const placeholder = placeholderProp ?? t("select.placeholder");

  // The value, the list, a label and a description are all tied to the control by id, so there is always
  // one. `useSafeId` keeps it usable in a CSS selector.
  const generatedId = useSafeId("uir-select");
  const id = idProp ?? field?.id ?? generatedId;

  const flat = useMemo(() => flatten(options), [options]);
  const indexByValue = useMemo(
    () => new Map(flat.map((entry, index) => [entry.option.value, index])),
    [flat]
  );

  /*
   * One selection model for both modes: an array of values. Single selection is the array of
   * at most one, which keeps every keyboard path identical between the two. `undefined` is
   * forwarded as `undefined` so an uncontrolled Select stays uncontrolled.
   */
  const toArray = (input: string | readonly string[] | undefined): string[] | undefined =>
    input === undefined ? undefined : typeof input === "string" ? [input] : [...input];

  const [selectedValues, setSelectedValues, resetSelectedValues] = useControllableState<string[]>({
    value: toArray(valueProp),
    defaultValue: toArray(defaultValue) ?? [],
    onChange: (next) => {
      if (multiple) (onValueChange as ((value: string[]) => void) | undefined)?.(next);
      else (onValueChange as ((value: string) => void) | undefined)?.(next[0] ?? "");
    },
  });
  const selected = selectedValues[0] ?? null;
  const chosenValues = useMemo(() => new Set(selectedValues), [selectedValues]);

  const [open, setOpen] = useState(false);
  /**
   * The index the user is on, separate from the index that is *selected*.
   *
   * APG listbox: moving the highlight does not change the selection until the user commits.
   * Conflating the two is the common mistake this component exists to avoid —
   * conflates them, which is why its Select highlights a new option as you arrow over it and a
   * consumer has to undo it.
   */
  const [activeIndex, setActiveIndex] = useState(-1);
  /** Whether the browser refused the form because nothing is chosen here. */
  const [stopped, setStopped] = useState(false);

  /*
   * The listbox node as *state*, not as a ref.
   *
   * `Portal` gates on a `mounted` flag so it is SSR safe, which means the listbox does not exist on
   * the commit where `open` flips — it arrives one commit later. A focus effect keyed on
   * `[activeIndex, open]` therefore runs against `null` and never looks again, leaving focus on the
   * trigger while the listbox is open. Keying on the node itself means the effect re-runs the
   * moment the node appears.
   *
   * The same reason `Dialog` holds a `surfaceNode` instead of a ref for its focus trap.
   */
  const [listboxNode, setListboxNode] = useState<HTMLDivElement | null>(null);

  const attachListbox = useCallback((node: HTMLDivElement | null) => {
    setListboxNode(node);
  }, []);

  /* The trigger node, which is `Popover`'s anchor. */
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const allRef = useRef<HTMLButtonElement | null>(null);

  /*
   * The consumer's ref, and the trigger node, in one mutable.
   *
   * Two reasons they are merged rather than kept separate with `composeRefs`:
   *
   * - `triggerRef` is the anchor for `Popover`, and `Popover`'s dismissal hook needs to know when
   *   the anchor is *this* node so a click on the trigger is not an outside press.
   * - `composeRefs` returns a new function whenever its inputs change, and a changed ref callback
   *   makes React detach and reattach it on the next commit. That is churn on every render of an
   *   open list, so one stable callback does both jobs.
   */
  const consumerRef = useRef<Ref<HTMLButtonElement>>(ref);
  consumerRef.current = ref;

  useFormReset(triggerRef, resetSelectedValues);

  const attachTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;

    const target = consumerRef.current;
    if (typeof target === "function") {
      target(node);
    } else if (target !== null && target !== undefined) {
      (target as { current: HTMLButtonElement | null }).current = node;
    }
  }, []);
  const typeaheadRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });

  const selectedIndex = flat.findIndex((entry) => entry.option.value === selected);
  const hasLabel = isRenderable(label);
  const hasHelper = isRenderable(helper);
  const helperId = hasHelper ? `${id}-helper` : undefined;
  /*
   * The chosen value is the first part of the description. A labelled button is announced by its label
   * alone, so without this a screen reader never says what is selected.
   */
  const valueId = `${id}-value`;
  /* A button cannot have `aria-required`. A label says it in words, and without one the description does. */
  const sayRequired = required && !hasLabel && field === null;
  const requiredId = sayRequired ? `${id}-required` : undefined;
  const describedBy =
    [valueId, requiredId, rest["aria-describedby"] ?? helperId ?? field?.helperId]
      .filter((part) => part !== undefined)
      .join(" ") || undefined;

  /*
   * The trigger's accessible name.
   *
   * `aria-labelledby` pointing at the visible label is preferred over `aria-label`, because the
   * label's own text is then the name and the two cannot drift apart. It is only emitted when
   * there is both a label and an id to point at; otherwise `aria-label` from the caller applies,
   * and `aria-haspopup="listbox"` with no name at all is a development warning below.
   *
   * Note this uses the label's *id* rather than wrapping the trigger in the `<label for>`, which
   * does happen but would be redundant: a `<label for>` on a `<button>` gives the button a name
   * only in browsers that support labelling buttons at all, and `aria-labelledby` is explicit and
   * universal.
   */
  const labelId = hasLabel ? `${id}-label` : undefined;
  const restAriaLabel = rest["aria-label"];
  const restAriaLabelledBy = rest["aria-labelledby"];
  const labelledBy = labelId ?? restAriaLabelledBy;
  // The list repeats the trigger's name. In a `FormField` that name is the field's label, which reaches the
  // trigger through its `for` and so has to be pointed at here.
  const listLabelledBy = labelledBy ?? (restAriaLabel === undefined ? field?.labelId : undefined);

  /** Every option that can actually be reached. Disabled ones are skipped by every path. */
  const enabledIndexes = useMemo(
    () => flat.map((entry, index) => (entry.option.disabled ? -1 : index)).filter((i) => i !== -1),
    [flat]
  );

  /** Step from `from` by `step`, skipping disabled options. Returns -1 when there are none. */
  const step = useCallback(
    (from: number, delta: number): number => {
      if (enabledIndexes.length === 0) return -1;

      const at = enabledIndexes.indexOf(from);
      if (at === -1 && from >= 0) {
        // On a disabled option, which a click can focus: go on from there rather than to an edge.
        const beyond =
          delta > 0
            ? enabledIndexes.find((index) => index > from)
            : enabledIndexes.filter((index) => index < from).at(-1);
        if (beyond !== undefined) return beyond;
      }
      if (at === -1) {
        // From an unhighlighted state, any direction lands on an edge: an arrow into a closed list
        // goes to the first or last option, which is what APG specifies.
        return delta > 0 ? (enabledIndexes[0] as number) : (enabledIndexes.at(-1) as number);
      }

      const next = Math.min(Math.max(at + delta, 0), enabledIndexes.length - 1);
      return enabledIndexes[next] as number;
    },
    [enabledIndexes]
  );

  /**
   * Close, and hand focus back to the trigger when it is in the list.
   *
   * The list unmounts on close, so focus left in it would fall to the page. An outside press still moves
   * focus to whatever was pressed, a moment later.
   */
  const closeList = useCallback(
    (highlight: number) => {
      const active = listboxNode?.ownerDocument.activeElement ?? null;
      if (listboxNode?.contains(active) === true)
        triggerRef.current?.focus({ preventScroll: true });
      setOpen(false);
      setActiveIndex(highlight);
    },
    [listboxNode]
  );

  const select = useCallback(
    (index: number) => {
      const entry = flat[index];
      if (entry === undefined || entry.option.disabled) return;

      const chosen = entry.option.value;
      if (multiple) {
        setSelectedValues(
          chosenValues.has(chosen)
            ? selectedValues.filter((value) => value !== chosen)
            : flat
                .map((item) => item.option.value)
                .filter((value) => value === chosen || chosenValues.has(value))
        );
      } else if (chosen !== selected) {
        // Choosing what is already chosen is not a change.
        setSelectedValues([chosen]);
      }
      if (closeOnSelect) closeList(index);
      else setActiveIndex(index);
    },
    [
      chosenValues,
      closeList,
      closeOnSelect,
      flat,
      multiple,
      selected,
      selectedValues,
      setSelectedValues,
    ]
  );

  /* ---- Opening ------------------------------------------------------- */

  const openList = useCallback(() => {
    if (disabled) return;

    /*
     * Where the highlight lands, and this is the one place the rule is decided.
     *
     * With a selection, the highlight goes to the selected option, so the listbox's position
     * matches what the trigger shows. Pressing Enter then re-selects what is already selected
     * rather than changing the value to something the user never chose.
     *
     * Without one, the highlight goes to the *first enabled* option rather than to nothing. That
     * is the rule worth arguing for, because the alternative — highlight nothing — leaves the open
     * listbox with no tab stop at all: focus stays on the trigger, and the roving-focus invariant
     * ("exactly one option is tabbable") is violated for as long as the list is open. Native
     * selects behave the same way, and it makes Enter a meaningful "take the first" rather than a
     * no-op. The cost is that opening an empty select and pressing Enter immediately selects the
     * first option, which is the documented trade-off.
     *
     * The browse keys do not come through here: they have already worked out where the highlight
     * should go, so they call `browse` directly.
     */
    const start = !enabledIndexes.includes(selectedIndex)
      ? (enabledIndexes[0] ?? -1)
      : selectedIndex;

    setActiveIndex(start);
    setOpen(true);
  }, [disabled, enabledIndexes, selectedIndex]);

  // The highlight goes back to the selection, so reopening lands where the user left it.
  const dismiss = useCallback(() => closeList(selectedIndex), [closeList, selectedIndex]);

  /*
   * Move focus to the highlighted option whenever the highlight moves, and when the listbox itself
   * appears.
   *
   * `listboxNode` is in the dependency array, and is the reason it is there: the node arrives one
   * commit *after* `open` flips, because `Portal` gates on a `mounted` flag. Without it in the
   * dependencies this effect runs once against `null` and never runs again, leaving focus on the
   * trigger while the listbox is open.
   *
   * `preventScroll` matters: the browser's default scrolls the focused element into view, which
   * scrolls the *page* too while the popover is still settling into place.
   */
  useEffect(() => {
    if (!open || activeIndex < 0) return;

    const option = listboxNode?.querySelectorAll<HTMLElement>(OPTION_SELECTOR)[activeIndex];
    option?.focus({ preventScroll: true });
    // Scrolls within the listbox's own scrollport, so the page does not move.
    option?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, listboxNode, open]);

  /**
   * Typeahead: go to the next option matching what the user typed.
   *
   * Characters accumulate within `typeaheadDelay` and reset after it, so "to" finds "Tokyo" and
   * typing "t", pausing, then "o" starts a new search rather than looking for "to". The same letter
   * again walks through the options starting with it, which is what every native select does and what
   * makes a long alphabet list navigable.
   *
   * On the closed trigger it commits, because that is the one way to change the value without opening
   * anything. In the open list it only moves the highlight, like every other key there.
   */
  const runTypeahead = useCallback(
    (character: string) => {
      if (!typeahead || disabled || enabledIndexes.length === 0) return;

      const now = Date.now();
      const burst = typeaheadRef.current;
      const text = now - burst.at > typeaheadDelay ? character : burst.text + character;
      typeaheadRef.current = { text, at: now };

      const repeated = [...text].every((letter) => letter === text[0]);
      const needle = foldText(repeated ? character : text);

      // One letter moves on from where the user is. A longer prefix may still match that very option.
      const from = open ? activeIndex : selectedIndex;
      const ahead = enabledIndexes.filter((index) => (repeated ? index > from : index >= from));
      const match = [...ahead, ...enabledIndexes].find((index) => {
        const entry = flat[index] as FlatOption;
        return foldText(announce(entry.option.label, entry.option.textValue)).startsWith(needle);
      });

      if (match === undefined) return;

      if (multiple || open) {
        setActiveIndex(match);
        setOpen(true);
        return;
      }

      if (match !== selectedIndex) setSelectedValues([(flat[match] as FlatOption).option.value]);
      setActiveIndex(match);
    },
    [
      activeIndex,
      disabled,
      enabledIndexes,
      flat,
      multiple,
      open,
      selectedIndex,
      setSelectedValues,
      typeahead,
      typeaheadDelay,
    ]
  );

  /**
   * Open the list with the highlight on an option, without committing it.
   *
   * This is the single path for every "browse" key on a closed select — arrows, `Home` and `End` —
   * and it deliberately does **not** call `setSelected`. The APG listbox pattern says a `Down Arrow`
   * "opens the listbox if it is not already displayed and moves visual focus to the first option",
   * and committing on the way would break the one distinction this component exists to keep:
   * moving the highlight is not selecting.
   *
   * The cost of that choice is that there is no arrow-key path to changing the value without
   * opening the list. That is fine, because typeahead is the fast path and is on by default — see
   * the split documented on {@link SelectOwnProps.typeahead}.
   */
  const browse = useCallback((to: number) => {
    setActiveIndex(to);
    setOpen(true);
  }, []);

  /* ---- Keyboard ------------------------------------------------------ */

  const canClear = clearable && !disabled && selectedValues.length > 0;
  const clear = (): void => {
    if (canClear) setSelectedValues([]);
  };
  const free = enabledIndexes.map((index) => (flat[index] as FlatOption).option.value);
  const allChosen = free.length > 0 && free.every((value) => chosenValues.has(value));
  /** Chosen options that are disabled stay as they are. */
  const toggleAll = (): void => {
    const changing = new Set(free);
    setSelectedValues(
      flat
        .map((entry) => entry.option.value)
        .filter((value) => (changing.has(value) ? !allChosen : chosenValues.has(value)))
    );
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    if (disabled) return;

    /*
     * Space and Enter are deliberately *not* handled here.
     *
     * The trigger is a real `<button>`, so the browser already activates it on both keys and fires a
     * `click`. Handling them again here means each press opens the list and then immediately closes
     * it: the keydown handler runs first, and the click that follows toggles the now-open list shut.
     * Letting the platform activate the button is also the reason `Button` and `Switch` need no
     * keydown handling at all.
     */

    /*
     * Alt+Arrow has to be tested *before* the bare arrows: `event.key` is still `ArrowDown` with
     * `altKey` set, so an arrow branch above this one would swallow it and open the list instead of
     * toggling it. This is the second of the two documented open/close spellings
     * ("[F4] / [Alt] + [Up] / [Alt] + [Down] / [Space] or [Enter] - Opens/closes the drop-down").
     */
    if (event.altKey && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      if (open) dismiss();
      else openList();
      return;
    }

    // APG listbox: a browse key on a closed select opens the list and moves the highlight.
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (open) {
        setActiveIndex((current) => step(current, event.key === "ArrowDown" ? 1 : -1));
        return;
      }

      /*
       * Stepping from the current selection rather than to an edge is what makes holding the key
       * walk the list once it is open. On an empty select it lands on the first (or last) enabled
       * option anyway, because `step(-1, 1)` returns the first enabled index.
       */
      browse(step(selectedIndex, event.key === "ArrowDown" ? 1 : -1));
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();

      // Same rule as the arrows: browse, do not commit.
      browse((event.key === "Home" ? enabledIndexes[0] : enabledIndexes.at(-1)) ?? -1);
      return;
    }

    /*
     * Escape closes the list even when focus is still on the trigger.
     *
     * `Popover`'s own Escape handling is disabled (`closeOnEscape={false}`) so the *listbox* can
     * restore its highlight, and the listbox only sees Escape when focus has moved into it. Without
     * this, opening with Space and pressing Escape leaves the list open — the one dismissal that
     * does not work from the position the user opened it from. With the list closed the key is left
     * alone, because it may be meant for a dialog around the field.
     */
    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      dismiss();
      return;
    }

    /*
     * Tab closes the list and is *not* prevented, so focus continues on to the next control in the
     * form.
     *
     * Focus is in the listbox by the time this can be reached, so this is the defensive path for
     * the one-render window before the focus effect lands. Preventing the default here would strand
     * focus on the trigger; letting it through moves focus onward, which is what Tab means.
     */
    if (event.key === "Tab") {
      if (open) dismiss();
      return;
    }

    if (event.key === "F4") {
      event.preventDefault();
      if (open) dismiss();
      else openList();
      return;
    }

    // A single printable character, and not a modifier combination. Space is the button's own key.
    if (event.key === "Backspace" || event.key === "Delete") {
      if (canClear) event.preventDefault();
      clear();
      return;
    }
    if (isPrintable(event) && event.key !== " " && !open) {
      runTypeahead(event.key);
    }
  };

  const onListboxKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    // Close and put the highlight back, rather than committing whatever was highlighted.
    if (event.key === "Escape" || event.key === "F4" || (event.altKey && event.key === "ArrowUp")) {
      event.preventDefault();
      dismiss();
      return;
    }

    // In the middle of typing "in review" a space is part of the text, not a choice.
    if (multiple && event.key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      toggleAll();
      return;
    }
    if (event.key === "Tab" && event.shiftKey && allRef.current !== null) {
      event.preventDefault();
      allRef.current.focus();
      return;
    }
    const typing =
      typeahead &&
      typeaheadRef.current.text !== "" &&
      Date.now() - typeaheadRef.current.at <= typeaheadDelay;

    if (event.key === "Enter" || (event.key === " " && !typing)) {
      event.preventDefault();
      if (activeIndex >= 0) select(activeIndex);
      return;
    }

    if (event.key === "Tab") {
      // Tab closes rather than being trapped. Trapping it inside a dropdown is what makes a list of
      // forty options impossible to leave with a keyboard.
      event.preventDefault();
      dismiss();
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const edge = event.key === "Home" ? enabledIndexes[0] : enabledIndexes.at(-1);
      if (edge !== undefined) setActiveIndex(edge);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const from = event.currentTarget.ownerDocument.activeElement;
      const index = from instanceof HTMLElement ? numberOf(from, flat) : -1;
      setActiveIndex(step(index, event.key === "ArrowDown" ? 1 : -1));
      return;
    }

    if (isPrintable(event)) {
      event.preventDefault();
      runTypeahead(event.key);
    }
  };

  /* ---- Development warnings ------------------------------------------ */

  const inField = field !== null;

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;

    const named =
      hasLabel || inField || restAriaLabel !== undefined || restAriaLabelledBy !== undefined;
    if (!named) {
      console.warn(
        "Select: no accessible name. Pass `label`, `aria-label` or `aria-labelledby`. A button " +
          'with `aria-haspopup="listbox"` and no name announces only "button, collapsed".'
      );
    }
  }, [hasLabel, inField, restAriaLabel, restAriaLabelledBy]);

  /* ---- Rendering ----------------------------------------------------- */

  const selectedOptions = flat
    .filter((entry) => chosenValues.has(entry.option.value))
    .map((entry) => entry.option);
  const isEmpty = selectedOptions.length === 0;

  let displayText: ReactNode;
  if (renderValue !== undefined) {
    displayText = multiple
      ? (renderValue as (options: SelectOption[]) => ReactNode)(selectedOptions)
      : (renderValue as (option: SelectOption | undefined) => ReactNode)(selectedOptions[0]);
  } else if (isEmpty) {
    displayText = placeholder;
  } else if (multiple) {
    displayText = selectedOptions.map((option, index) => (
      <span key={option.value}>
        {index > 0 ? ", " : null}
        {option.label}
      </span>
    ));
  } else {
    displayText = (flat[selectedIndex] as FlatOption).option.label;
  }

  const inPopup = (node: EventTarget | null): boolean =>
    node instanceof Element && node.closest(".uir-select__popover")?.id === `${id}-listbox`;

  const labelElement = hasLabel ? (
    <label
      {...partProps("label", "uir-select__label", classNames, slotProps)}
      id={labelId}
      htmlFor={id}
    >
      {label}
      {required ? (
        <>
          <span aria-hidden="true"> *</span>
          <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
        </>
      ) : null}
    </label>
  ) : null;

  const maxHeight =
    menuMaxHeight === undefined
      ? undefined
      : typeof menuMaxHeight === "number"
        ? `${menuMaxHeight}px`
        : menuMaxHeight;

  return (
    <div
      {...partProps("root", "uir-select", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-variant={variant}
      data-tone={tone}
      data-invalid={invalid ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-required={required ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      data-floating-label={floatingLabel && hasLabel ? "" : undefined}
      data-raised={floatingLabel && (open || !isEmpty) ? "" : undefined}
      data-has-start-adornment={isRenderable(startAdornment) ? "" : undefined}
      data-empty={isEmpty ? "" : undefined}
      data-multiple={multiple ? "" : undefined}
      data-clearable={canClear ? "" : undefined}
      data-loading={loading ? "" : undefined}
    >
      {floatingLabel ? null : labelElement}

      {/*
        A hidden input cannot be `required`, and neither can a button. This one can: it is empty while
        nothing is chosen, so the browser stops the form, moves the focus here and shows its message. It
        keeps the focus, because Chrome takes the message away with it. The next key goes to the trigger.
        It has no name, so it is not sent, and it is hidden from everyone until the browser comes to it.
      */}
      {required && !disabled && isEmpty ? (
        <input
          className="uir-select__validity"
          form={rest.form}
          type="text"
          role="combobox"
          required
          value=""
          tabIndex={-1}
          aria-hidden={stopped ? undefined : true}
          aria-haspopup="listbox"
          aria-expanded={false}
          aria-label={restAriaLabel}
          aria-labelledby={listLabelledBy}
          onChange={() => undefined}
          onInvalid={() => setStopped(true)}
          onFocus={() => setStopped(true)}
          onBlur={() => setStopped(false)}
          onKeyDown={(event) => {
            if (["Tab", "Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
            triggerRef.current?.focus();
            onTriggerKeyDown(event as unknown as React.KeyboardEvent<HTMLButtonElement>);
          }}
        />
      ) : null}

      {/*
        A real `<button>`, not a `div` with `role="combobox"`.
        `aria-haspopup="listbox"` and `aria-expanded` are real state on a real control, and the
        browser's own Space/Enter activation comes for free. APG's select-only combobox would put
        focus on the listbox from the start; that is the other valid pattern and it would need the
        text input this component does not have.
      */}
      <span
        className="uir-select__field"
        data-floating-notch={floatingLabel && hasLabel ? "" : undefined}
        data-notch-raised={floatingLabel && (open || !isEmpty) ? "" : undefined}
        data-notch-disabled={floatingLabel && disabled ? "" : undefined}
        data-notch-inert={floatingLabel && disabled ? "" : undefined}
        data-notch-plain={
          floatingLabel && (variant === "ghost" || variant === "solid") ? "" : undefined
        }
      >
        {floatingLabel ? labelElement : null}
        <button
          {...rest}
          {...partProps("trigger", "uir-select__trigger", classNames, slotProps)}
          ref={attachTrigger}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-busy={loading || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy}
          onClick={composeHandlers(
            () => {
              if (open) dismiss();
              else openList();
            },
            rest.onClick as ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined
          )}
          onKeyDown={composeHandlers(onTriggerKeyDown, onKeyDown)}
          // The list is part of the field, so moving into it and back is neither a blur nor a focus.
          onFocus={(event) => {
            if (!inPopup(event.relatedTarget)) onFocus?.(event);
          }}
          onBlur={(event) => {
            if (!inPopup(event.relatedTarget)) onBlur?.(event);
          }}
        >
          {isRenderable(startAdornment) ? (
            <span className="uir-select__adornment uir-select__adornment--start" aria-hidden="true">
              {startAdornment}
            </span>
          ) : null}

          <span {...partProps("value", "uir-select__value", classNames, slotProps)} id={valueId}>
            {displayText}
          </span>

          {isRenderable(endAdornment) ? (
            <span className="uir-select__adornment uir-select__adornment--end" aria-hidden="true">
              {endAdornment}
            </span>
          ) : null}

          {/*
          The chevron is a CSS triangle rather than an SVG or an icon slot, for the same reason as
          `Popover`'s arrow, and it is `aria-hidden` because `aria-expanded` already says whether
          the list is open.
        */}
          <span className="uir-select__chevron" aria-hidden="true" />
        </button>
        {canClear ? (
          <button
            {...partProps("clear", "uir-select__clear", classNames, slotProps)}
            type="button"
            tabIndex={-1}
            aria-label={t("combobox.clear")}
            onClick={() => {
              clear();
              triggerRef.current?.focus();
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        ) : null}
        {/*
          The outline and focus halo of a floating label; see `FloatingNotch`. The label stays the accessible name.
        */}
        {floatingLabel && hasLabel ? <FloatingNotch label={label} required={required} /> : null}
      </span>
      {sayRequired ? (
        <span id={requiredId} hidden>
          {t("common.required")}
        </span>
      ) : null}

      {/*
        The trigger is a `<button>`, and a button submits nothing. A hidden input carries the value
        so the form actually receives it
        behaviour, reached through the one element the platform offers.
      */}
      {name === undefined ? null : multiple ? (
        selectedValues.map((value) => (
          <input
            key={value}
            type="hidden"
            name={name}
            form={rest.form}
            value={value}
            disabled={disabled}
            readOnly
          />
        ))
      ) : (
        <input
          type="hidden"
          name={name}
          form={rest.form}
          value={selected ?? ""}
          disabled={disabled}
          readOnly
        />
      )}

      {hasHelper ? (
        <div {...partProps("helper", "uir-select__helper", classNames, slotProps)} id={helperId}>
          {helper}
        </div>
      ) : reserveHelperSpace ? (
        <div
          {...partProps("helper", "uir-select__helper", classNames, slotProps)}
          data-reserved=""
          aria-hidden="true"
        />
      ) : null}

      {/*
        `Popover` is composed for the positioning, the portal, the outside-press dismissal and the
        anchor-out-of-view dismissal — all of which a listbox genuinely needs and none of which is
        worth reimplementing. What `Select` keeps to itself is the keyboard contract, the selection
        model and the roles, because those are the component.

        `closeOnEscape={false}` and `modal` unset: a dropdown must never be modal and must not take
        focus away from the listbox, which manages focus itself.
      */}
      <Popover
        open={open}
        onOpenChange={(next) => {
          // `Popover` closes on Escape and on an outside press; the listbox handles Escape itself so
          // it can restore the highlight, so it only needs to react to a dismissal it did not
          // initiate.
          if (!next) dismiss();
        }}
        anchor={triggerRef}
        placement="bottom"
        align="stretch"
        id={`${id}-listbox`}
        className={cx("uir-select__popover", popupClassName, classNames?.popup)}
        closeOnEscape={false}
        closeOnOutsidePress={closeOnOutsidePress}
        closeOnAnchorOutOfView
        title={undefined}
        label={typeof label === "string" ? label : restAriaLabel}
        aria-labelledby={typeof label === "string" ? undefined : listLabelledBy}
      >
        {multiple && showSelectAll && free.length > 1 ? (
          <button
            {...partProps("select-all", "uir-select__all", classNames, slotProps)}
            ref={allRef}
            type="button"
            onClick={toggleAll}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                dismiss();
              } else if (event.key === "Tab" || event.key === "ArrowDown") {
                event.preventDefault();
                listboxNode?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
              }
            }}
          >
            {allChosen ? t("select.clearAll") : t("multiCombobox.selectAll")}
          </button>
        ) : null}
        {loading && flat.length === 0 ? (
          <div className="uir-select__empty" role="status">
            {t("common.loading")}
          </div>
        ) : null}
        <div
          {...partProps("listbox", "uir-select__listbox", classNames, slotProps)}
          style={
            maxHeight === undefined
              ? slotProps?.listbox?.style
              : { ...slotProps?.listbox?.style, maxBlockSize: maxHeight }
          }
          ref={attachListbox}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          aria-label={listLabelledBy === undefined ? restAriaLabel : undefined}
          aria-labelledby={listLabelledBy}
          onKeyDown={onListboxKeyDown}
          onClick={(event) => {
            // Committing on the listbox's own click means a press anywhere on an option selects it,
            // without each option carrying its own handler.
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;

            const option = target.closest<HTMLElement>(OPTION_SELECTOR);
            if (option === null) return;

            select(numberOf(option, flat));
          }}
        >
          {/* Not while closed: a form draws again on every key, and a list of countries is long. */}
          {(open ? options : []).map((item, itemIndex) => {
            if (isOptionGroup(item)) {
              const groupId = `${id}-group-${itemIndex}`;
              const groupName = announce(item.label, item.textValue);

              return (
                <div
                  key={groupId}
                  className="uir-select__group"
                  role="group"
                  aria-label={groupName === "" ? undefined : groupName}
                  aria-labelledby={groupName === "" ? `${groupId}-label` : undefined}
                  id={groupId}
                >
                  <div
                    className="uir-select__group-label"
                    id={`${groupId}-label`}
                    aria-hidden="true"
                  >
                    {item.label}
                  </div>
                  {item.options.map((option) => renderOption(option))}
                </div>
              );
            }

            return renderOption(item);
          })}
        </div>
      </Popover>
    </div>
  );

  /** One option. Declared inside the component so it closes over `flat` and `activeIndex`. */
  function renderOption(option: SelectOption) {
    const index = indexByValue.get(option.value);
    const isSelected = chosenValues.has(option.value);
    const isActive = index === activeIndex;

    return (
      <div
        key={option.value}
        {...partProps("option", "uir-select__option", classNames, slotProps)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        tabIndex={isActive ? 0 : -1}
        data-uir-value={option.value}
        data-active={isActive ? "" : undefined}
        data-selected={isSelected ? "" : undefined}
        data-disabled={option.disabled ? "" : undefined}
      >
        {multiple ? <span className="uir-select__check" aria-hidden="true" /> : null}
        {isRenderable(option.icon) ? (
          <span className="uir-select__option-icon" aria-hidden="true">
            {option.icon}
          </span>
        ) : null}
        <span className="uir-select__option-label">
          {option.label}
          {isRenderable(option.children) ? (
            <span className="uir-select__option-detail">{option.children}</span>
          ) : null}
        </span>
      </div>
    );
  }
});

/**
 * An element's index among the options.
 *
 * Read from `data-uir-value` rather than by comparing DOM order, because grouped options are
 * nested inside group elements and `querySelectorAll` order is not the same as a flattened index
 * once groups exist.
 */
function numberOf(element: HTMLElement, flat: readonly FlatOption[]): number {
  const value = element.dataset["uirValue"];
  if (value === undefined) return -1;

  return flat.findIndex((entry) => entry.option.value === value);
}
