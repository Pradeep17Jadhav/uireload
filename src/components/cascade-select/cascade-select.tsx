/** CascadeSelect: a field to choose step by step, with a column for each step. */

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { activeElementOf } from "../../internal/dom";
import { useAnnounce } from "../../internal/use-announce";
import {
  foldText,
  glyph,
  isRenderable,
  markText,
  partProps,
  PickField,
  readDirection,
  useControllableState,
  useDefaultProps,
  useIsomorphicLayoutEffect,
  useSafeId,
  useTranslator,
} from "../../internal";
import { Popover } from "../popover";
import { Spinner } from "../spinner";
import type { CascadeSelectOption, CascadeSelectProps } from "./cascade-select.types";

const NONE: readonly string[] = [];
const TYPING_PAUSE = 500;
/** Results of a search. More than this nobody reads. */
const MOST_FOUND = 100;

type Loaded = readonly CascadeSelectOption[] | "loading" | "error";

const keyOf = (path: readonly string[]): string => JSON.stringify(path);
const samePath = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((value, at) => value === b[at]);

/**
 * A dropdown in steps, where each choice opens the options of the next: country, state, city.
 *
 * **Use when** the options are in groups with the same few steps, and people know the way.
 *
 * **Use instead:** `TreeSelect` to choose several, or when the steps are not the same everywhere, `Select`
 * for a flat list, separate `Select` fields when each step matters on its own.
 *
 * **Note:** the value is the whole path, a list with one value for each step. In a form each step is sent
 * under the same name.
 *
 * @example
 * ```tsx
 * import { CascadeSelect } from "uireload/components/cascade-select";
 *
 * <CascadeSelect
 *   label="City"
 *   levels={["State", "City"]}
 *   options={[
 *     {
 *       value: "mh",
 *       label: "Maharashtra",
 *       options: [
 *         { value: "pune", label: "Pune" },
 *         { value: "mumbai", label: "Mumbai" },
 *       ],
 *     },
 *     { value: "ka", label: "Karnataka", options: [{ value: "blr", label: "Bengaluru" }] },
 *   ]}
 *   defaultValue={["mh", "pune"]}
 * />;
 * ```
 */
export const CascadeSelect = forwardRef<HTMLButtonElement, CascadeSelectProps>(
  function CascadeSelect(inProps, ref) {
    const {
      options,
      value: valueProp,
      defaultValue = NONE,
      onValueChange,
      loadOptions,
      parentsSelectable = false,
      expandOn = "click",
      display = "path",
      separator = " / ",
      renderValue,
      searchable = false,
      levels,
      showLevels = false,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      placeholder,
      tone = "primary",
      size = "md",
      messages,
      classNames,
      slotProps,
      ...rest
    } = useDefaultProps("CascadeSelect", inProps);
    const t = useTranslator(messages);
    const id = useSafeId("uir-cascade-select");

    /** What `loadOptions` brought, by the path it belongs to. */
    const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
    const inside = (
      option: CascadeSelectOption,
      path: readonly string[]
    ): readonly CascadeSelectOption[] | undefined => {
      const extra = loaded[keyOf(path)];
      return (
        option.options ?? (Array.isArray(extra) ? (extra as CascadeSelectOption[]) : undefined)
      );
    };
    const isParent = (option: CascadeSelectOption, path: readonly string[]): boolean => {
      const next = inside(option, path);
      return next === undefined ? option.hasOptions === true : next.length > 0;
    };
    /** The options that values lead to, as far as they are known. */
    const follow = (values: readonly string[]): CascadeSelectOption[] => {
      const path: CascadeSelectOption[] = [];
      let here: readonly CascadeSelectOption[] | undefined = options;
      for (const [at, step] of values.entries()) {
        const option: CascadeSelectOption | undefined = here?.find((one) => one.value === step);
        if (option === undefined) break;
        path.push(option);
        here = inside(option, values.slice(0, at + 1));
      }
      return path;
    };

    const [value, setValue, resetValue] = useControllableState<readonly string[]>({
      value: valueProp,
      defaultValue,
      onChange: (next) => onValueChange?.([...next], follow(next)),
    });
    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [query, setQuery] = useState("");
    /** The options that are open, one for each column but the last. */
    const [active, setActive] = useState<readonly string[]>(value);
    /** Where the focus is: a path that ends with the option. */
    const [current, setCurrent] = useState<readonly string[] | null>(null);
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
      setWasOpen(open);
      if (open) {
        setActive(value);
        setCurrent(value.length > 0 ? value : null);
      } else {
        setQuery("");
      }
    }

    const load = (path: readonly string[]): void => {
      const chain = follow(path);
      const option = chain.at(-1);
      const key = keyOf(path);
      if (option === undefined || chain.length !== path.length || loadOptions === undefined) return;
      if (option.options !== undefined || option.hasOptions !== true) return;
      if (loaded[key] !== undefined && loaded[key] !== "error") return;
      setLoaded((now) => ({ ...now, [key]: "loading" }));
      new Promise<readonly CascadeSelectOption[]>((resolve) => resolve(loadOptions(chain))).then(
        (next) => setLoaded((now) => ({ ...now, [key]: next })),
        () => setLoaded((now) => ({ ...now, [key]: "error" }))
      );
    };

    /* The options that lead to the value may not be there yet when it opens. */
    useEffect(() => {
      if (!open) return;
      active.forEach((_, at) => {
        const path = active.slice(0, at + 1);
        if (loaded[keyOf(path)] === undefined) load(path);
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps -- `load` only reads `loaded` and `options`.
    }, [active, loaded, open, options]);

    /* ---- Columns ------------------------------------------------------------- */

    interface Column {
      path: readonly string[];
      options: readonly CascadeSelectOption[];
      state?: "loading" | "error";
    }
    const columns: Column[] = [{ path: NONE, options }];
    active.every((step, at) => {
      const path = active.slice(0, at + 1);
      const option = columns.at(-1)?.options.find((one) => one.value === step);
      if (option === undefined || !isParent(option, path)) return false;
      const next = inside(option, path);
      const state = loaded[keyOf(path)];
      if (next !== undefined) columns.push({ path, options: next });
      else columns.push({ path, options: [], state: state === "error" ? "error" : "loading" });
      return next !== undefined;
    });

    const needle = foldText(query.trim());
    const found = useMemo(() => {
      if (needle === "") return [];
      const result: CascadeSelectOption[][] = [];
      const visit = (list: readonly CascadeSelectOption[], before: CascadeSelectOption[]): void => {
        for (const option of list) {
          if (result.length >= MOST_FOUND) return;
          const path = [...before, option];
          const values = path.map((one) => one.value);
          const next = inside(option, values);
          const leaf = !isParent(option, values);
          if (
            (leaf || parentsSelectable) &&
            foldText(path.map((one) => one.label).join(separator)).includes(needle)
          ) {
            result.push(path);
          }
          if (next !== undefined) visit(next, path);
        }
      };
      visit(options, []);
      return result;
      // eslint-disable-next-line react-hooks/exhaustive-deps -- the two functions only read `loaded`.
    }, [loaded, needle, options, parentsSelectable, separator]);

    /* ---- Choosing -------------------------------------------------------------- */

    const choose = (path: readonly string[]): void => {
      if (!samePath(path, value)) setValue(path);
    };
    const press = (option: CascadeSelectOption, path: readonly string[]): void => {
      if (option.disabled === true) return;
      setCurrent(path);
      if (!isParent(option, path)) {
        choose(path);
        setActive(path);
        setOpen(false);
        return;
      }
      setActive(path);
      load(path);
      if (parentsSelectable) choose(path);
    };

    /* ---- Keyboard --------------------------------------------------------------- */

    const panel = useRef<HTMLDivElement | null>(null);
    /** Set by a key: the focus goes to this option once it is there. */
    const target = useRef<readonly string[] | null>(null);
    useIsomorphicLayoutEffect(() => {
      const wanted = target.current;
      if (wanted === null || panel.current === null) return;
      const key = keyOf(wanted);
      const node = Array.from(panel.current.querySelectorAll<HTMLElement>("[data-path]")).find(
        (one) => one.dataset["path"] === key
      );
      if (node === undefined) return;
      target.current = null;
      node.focus({ preventScroll: true });
      node.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    });
    /* Where the columns do not fit, a press shows the one that it opened. */
    const depth = useRef(columns.length);
    useIsomorphicLayoutEffect(() => {
      const isDeeper = columns.length > depth.current;
      depth.current = columns.length;
      if (!isDeeper || panel.current?.contains(activeElementOf(panel.current)) !== true) return;
      panel.current.lastElementChild?.scrollIntoView?.({
        behavior: "smooth",
        block: "nearest",
        inline: "end",
      });
    }, [columns.length]);
    const goTo = (path: readonly string[]): void => {
      target.current = path;
      setCurrent([...path]);
    };

    const typed = useRef({ text: "", at: 0 });
    const handleKeyDown = (event: KeyboardEvent<HTMLElement>, path: readonly string[]): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const level = path.length - 1;
      const column = columns[level];
      if (column === undefined) return;
      const list = column.options;
      const at = list.findIndex((one) => one.value === path[level]);
      const option = list[at];
      if (option === undefined) return;
      const beside = (index: number): void => {
        const next = list[(index + list.length) % list.length];
        if (next !== undefined) goTo([...column.path, next.value]);
      };
      const forward = readDirection(event.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight";
      switch (event.key) {
        case "ArrowDown":
          beside(at + 1);
          break;
        case "ArrowUp":
          beside(at - 1);
          break;
        case "Home":
          beside(0);
          break;
        case "End":
          beside(-1);
          break;
        case "ArrowLeft":
        case "ArrowRight":
          if (event.key !== forward) {
            if (column.path.length > 0) goTo(column.path);
          } else if (option.disabled !== true && isParent(option, path)) {
            setActive(path);
            load(path);
            const first = inside(option, path)?.[0];
            if (first !== undefined) goTo([...path, first.value]);
          }
          break;
        case "Enter":
        case " ": {
          press(option, path);
          const first = inside(option, path)?.[0];
          if (option.disabled !== true && first !== undefined && !parentsSelectable) {
            goTo([...path, first.value]);
          } else if (parentsSelectable && option.disabled !== true) {
            setOpen(false);
          }
          break;
        }
        default: {
          if (event.key.length !== 1) return;
          const now = Date.now();
          const text =
            (now - typed.current.at > TYPING_PAUSE ? "" : typed.current.text) + foldText(event.key);
          typed.current = { text, at: now };
          const start = text.length === 1 ? at + 1 : at;
          const order = [...list.slice(start), ...list.slice(0, start)];
          const match = order.find((one) => foldText(one.label).startsWith(text));
          if (match !== undefined) goTo([...column.path, match.value]);
        }
      }
      event.preventDefault();
    };

    /* ---- Drawing ------------------------------------------------------------------ */

    const chosen = follow(value);
    /* A value whose options are not loaded is shown as it is. */
    const words = value.map((step, at) => chosen[at]?.label ?? step);
    const text = display === "last" ? (words.at(-1) ?? "") : words.join(separator);
    const levelName = (level: number): string =>
      levels?.[level] ?? t("cascadeSelect.level", { level: level + 1 });

    /* One option can be reached with `Tab`: the one that was left, the chosen one, or the first. */
    const known = columns.some((column, level) =>
      column.options.some((one) =>
        samePath([...column.path, one.value], current?.slice(0, level + 1) ?? NONE)
      )
    );
    const stop =
      current !== null &&
      known &&
      samePath(current.slice(0, -1), columns[current.length - 1]?.path ?? ["?"])
        ? current
        : options[0] === undefined
          ? NONE
          : [options[0].value];

    const drawOption = (
      option: CascadeSelectOption,
      path: readonly string[],
      at: number,
      of: number
    ): ReactNode => {
      const parent = isParent(option, path);
      const isOpen = parent && samePath(active.slice(0, path.length), path);
      const selected = samePath(path, value);
      const busy = loaded[keyOf(path)] === "loading";
      return (
        <div
          {...partProps("option", "uir-cascade-select__option", classNames, slotProps)}
          key={option.value}
          role="treeitem"
          aria-level={path.length}
          aria-setsize={of}
          aria-posinset={at + 1}
          aria-expanded={parent ? isOpen : undefined}
          aria-selected={selected}
          aria-disabled={option.disabled || undefined}
          tabIndex={samePath(path, stop) ? 0 : -1}
          data-path={keyOf(path)}
          data-active={isOpen ? "" : undefined}
          data-selected={
            selected || (samePath(path, value.slice(0, path.length)) && !parent) ? "" : undefined
          }
          data-disabled={option.disabled === true ? "" : undefined}
          onClick={() => press(option, path)}
          onPointerEnter={(event) => {
            if (expandOn !== "hover" || event.pointerType !== "mouse") return;
            if (option.disabled === true || isOpen) return;
            setActive(path);
            load(path);
          }}
          onKeyDown={(event) => handleKeyDown(event, path)}
        >
          {isRenderable(option.icon) ? (
            <span className="uir-cascade-select__option-icon" aria-hidden="true">
              {option.icon}
            </span>
          ) : null}
          <span className="uir-cascade-select__option-label">{option.label}</span>
          {parent || selected ? (
            <span
              className="uir-cascade-select__option-mark"
              data-turns={parent ? "" : undefined}
              aria-hidden="true"
            >
              {busy ? (
                <Spinner size="sm" tone="neutral" />
              ) : (
                glyph(parent ? "chevron-end" : "check")
              )}
            </span>
          ) : null}
        </div>
      );
    };

    const results = (
      <div className="uir-cascade-select__columns" data-searching="">
        <div
          {...partProps("column", "uir-cascade-select__column", classNames, slotProps)}
          role="listbox"
          aria-label={t("filterBar.search")}
        >
          {found.map((path, at) => {
            const values = path.map((one) => one.value);
            const off = path.some((one) => one.disabled === true);
            return (
              <div
                {...partProps("option", "uir-cascade-select__option", classNames, slotProps)}
                key={keyOf(values)}
                role="option"
                aria-selected={samePath(values, value)}
                aria-disabled={off || undefined}
                tabIndex={at === 0 ? 0 : -1}
                data-selected={samePath(values, value) ? "" : undefined}
                data-disabled={off ? "" : undefined}
                onClick={() => {
                  if (off) return;
                  choose(values);
                  setOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.currentTarget.click();
                    return;
                  }
                  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
                  if (step === undefined) return;
                  event.preventDefault();
                  const all = event.currentTarget.parentElement?.children;
                  const next = all?.[(at + step + found.length) % found.length];
                  (next as HTMLElement | undefined)?.focus();
                }}
              >
                <span className="uir-cascade-select__option-label">
                  {markText(path.map((one) => one.label).join(separator), query)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );

    return (
      <PickField
        {...rest}
        classNames={classNames}
        slotProps={slotProps}
        base="uir-cascade-select"
        t={t}
        triggerRef={ref}
        tone={tone}
        size={size}
        placeholder={placeholder ?? t("select.placeholder")}
        open={open}
        onOpenChange={setOpen}
        text={text}
        shown={renderValue !== undefined && chosen.length > 0 ? renderValue(chosen) : undefined}
        onClear={() => {
          choose(NONE);
          setActive(NONE);
          setCurrent(null);
        }}
        onReset={() => {
          resetValue();
          setActive(NONE);
        }}
        values={value}
        search={searchable ? { text: query, onChange: setQuery } : undefined}
        findOption={(node) => node.querySelector('[tabindex="0"]')}
        onSearchEnter={() => {
          const first = found.find((path) => path.every((one) => one.disabled !== true));
          if (first === undefined) return;
          choose(first.map((one) => one.value));
          setOpen(false);
        }}
        panel={
          options.length === 0 || (needle !== "" && found.length === 0) ? null : needle !== "" ? (
            results
          ) : (
            <div
              className="uir-cascade-select__columns"
              ref={panel}
              role="tree"
              aria-label={typeof rest.label === "string" ? rest.label : t("select.placeholder")}
            >
              {columns.map((column, level) => (
                <div
                  {...partProps("column", "uir-cascade-select__column", classNames, slotProps)}
                  key={keyOf(column.path)}
                  id={`${id}-${level}`}
                  role={column.options.length === 0 ? undefined : "group"}
                  aria-label={column.options.length === 0 ? undefined : levelName(level)}
                >
                  {showLevels ? (
                    <div className="uir-cascade-select__level" aria-hidden="true">
                      {levelName(level)}
                    </div>
                  ) : null}
                  {column.state === undefined ? (
                    column.options.map((option, at) =>
                      drawOption(option, [...column.path, option.value], at, column.options.length)
                    )
                  ) : (
                    <Waiting
                      text={t(column.state === "error" ? "common.error" : "common.loading")}
                    />
                  )}
                </div>
              ))}
            </div>
          )
        }
        surface={(props) => (
          <Popover
            {...props}
            data-size={size}
            data-tone={tone}
            placement="bottom"
            align="start"
            offset={4}
            autoFocus={false}
          />
        )}
      />
    );
  }
);

/** A column that is not there yet, or did not come. Said once, as nothing in a tree is read by itself. */
function Waiting({ text }: { text: string }): ReactNode {
  const announce = useAnnounce();
  useIsomorphicLayoutEffect(() => {
    announce(text);
  }, [announce, text]);
  return <div className="uir-cascade-select__note">{text}</div>;
}
