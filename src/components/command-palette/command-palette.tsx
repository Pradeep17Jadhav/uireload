/**
 * CommandPalette: search for what to do and where to go, from the keyboard.
 *
 * The WAI-ARIA combobox pattern with a list that is always open: focus stays in the input, and
 * `aria-activedescendant` names the highlighted option. The surface over the page is `Dialog`.
 */

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { announce } from "../../announce";
import { useHotkey } from "../../hooks";
import {
  cx,
  glyph,
  idPart,
  isRenderable,
  markText,
  readDirection,
  useControllableState,
  useDefaultProps,
  useSafeId,
  useTranslator,
} from "../../internal";
import { Dialog, DialogContent } from "../dialog";
import { Spinner } from "../spinner";
import { flatten, rank, type Found } from "./search";
import type { CommandAction, CommandItem, CommandPaletteProps } from "./command-palette.types";

/** The keys of a shortcut as this computer writes them. `null` until that is known. */
function useKeys(shortcut: string | undefined): string[] | null {
  const [keys, setKeys] = useState<string[] | null>(null);
  useEffect(() => {
    if (shortcut === undefined) {
      setKeys(null);
      return;
    }
    const apple = /mac|iphone|ipad/i.test(navigator.userAgent);
    const names: Record<string, string> = {
      mod: apple ? "⌘" : "Ctrl",
      ctrl: apple ? "⌃" : "Ctrl",
      meta: apple ? "⌘" : "Win",
      alt: apple ? "⌥" : "Alt",
      shift: apple ? "⇧" : "Shift",
      enter: "↵",
      escape: "Esc",
    };
    setKeys(
      shortcut
        .toLowerCase()
        .split("+")
        .map((key) => names[key.trim()] ?? (key.length <= 1 ? key.toUpperCase() || "+" : key))
    );
  }, [shortcut]);
  return keys;
}

function Keys({ shortcut, className }: { shortcut: string; className: string }) {
  const keys = useKeys(shortcut);
  if (keys === null) return null;
  return (
    <span className={className} aria-hidden="true">
      {keys.map((key, index) => (
        <kbd key={index} className="uir-command-palette__key">
          {key}
        </kbd>
      ))}
    </span>
  );
}

/** Makes one shortcut work. A component, because there are as many as there are items. */
function Binding({ keys, onPress }: { keys: string; onPress: () => void }) {
  useHotkey(keys, onPress);
  return null;
}

const NONE: readonly string[] = [];

type Section = { heading: string | undefined; found: Found[] };

type BodyProps = Omit<
  CommandPaletteProps,
  "display" | "open" | "defaultOpen" | "onOpenChange" | "hotkey" | "bindShortcuts" | "ref"
> & { onDone: () => void; name: string };

function Body({
  items: allItems,
  onDone,
  name,
  onSelect,
  query: queryProp,
  onQueryChange,
  filter = true,
  searchInside = true,
  maxResults = 100,
  loading = false,
  recent = NONE,
  empty,
  renderPreview,
  footer,
  placeholder,
  messages,
  classNames,
}: BodyProps) {
  const t = useTranslator(messages);
  const id = useSafeId("uir-command-palette");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useControllableState<string>({
    value: queryProp,
    defaultValue: "",
    onChange: onQueryChange,
  });

  /* ---- Lists inside lists ------------------------------------------------- */

  const [path, setPath] = useState<readonly string[]>([]);
  const pages: CommandItem[] = [];
  let items = allItems;
  for (const step of path) {
    const next = items.find((item) => item.id === step);
    if (next?.items === undefined) break;
    pages.push(next);
    items = next.items;
  }

  /* ---- What is shown ------------------------------------------------------ */

  const searched = query.trim();
  const sections = useMemo<Section[]>(() => {
    if (searched === "" || filter === false) {
      const all = items.map((item) => ({ item, path: [] }));
      const everything =
        searched === "" && path.length === 0 && recent.length > 0 ? flatten(items, true) : [];
      const first =
        everything.length > 0
          ? recent.flatMap((wanted) => {
              const match = everything.find((entry) => entry.item.id === wanted);
              return match === undefined ? [] : [match];
            })
          : [];
      const early = new Set(first.map((entry) => entry.item.id));
      return [
        ...(first.length > 0 ? [{ heading: t("commandPalette.recent"), found: first }] : []),
        ...sectionsOf(all.filter((entry) => !early.has(entry.item.id)).slice(0, maxResults)),
      ];
    }
    const found = flatten(items, searchInside)
      .map((entry) => ({
        entry,
        rank:
          typeof filter === "function"
            ? filter(entry.item, searched)
              ? 1
              : 0
            : rank(entry.item, searched),
      }))
      .filter((result) => result.rank > 0)
      /* Sorting keeps the order of equals, so items that fit as well stay as they were given. */
      .sort((a, b) => b.rank - a.rank)
      .slice(0, maxResults);
    return sectionsOf(found.map((result) => result.entry));
  }, [filter, items, maxResults, path.length, recent, searchInside, searched, t]);
  const rows = sections.flatMap((section) => section.found);
  const enabled = rows.filter((row) => row.item.disabled !== true);

  const [wanted, setWantedItem] = useState<string | null>(null);
  const [wantedAction, setWantedAction] = useState<string | null>(null);
  const setWanted = (item: string | null, action: string | null = null): void => {
    setWantedItem(item);
    setWantedAction(action);
  };
  const active = enabled.find((row) => row.item.id === wanted) ?? enabled[0];
  const activeId = active?.item.id;
  const activeAction = active?.item.actions?.find((action) => action.id === wantedAction);
  const hasActions = enabled.some((row) => (row.item.actions?.length ?? 0) > 0);
  const optionId = (item: CommandItem, action?: CommandAction): string =>
    `${id}-option-${idPart(item.id)}${action === undefined ? "" : `-action-${idPart(action.id)}`}`;

  /* Only for the keyboard: under the pointer the option is in view already. */
  const byKey = useRef(false);
  useEffect(() => {
    if (!byKey.current) return;
    byKey.current = false;
    listRef.current?.querySelector("[data-active]")?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, activeAction?.id]);
  useEffect(() => {
    if (listRef.current !== null) listRef.current.scrollTop = 0;
  }, [searched, path]);

  /* After a pause, so that it does not talk over the letters being typed. */
  const count = rows.length;
  const report =
    searched === "" || loading
      ? ""
      : count === 0
        ? t("commandPalette.empty", { query: searched })
        : t(count === 1 ? "commandPalette.countOne" : "commandPalette.count", { count });
  useEffect(() => {
    if (report === "") return;
    const timer = setTimeout(() => announce(report), 600);
    return () => clearTimeout(timer);
  }, [report]);

  const change = (next: string): void => {
    setQuery(next);
    setWanted(null);
  };
  const back = (): void => {
    setWanted(path.at(-1) ?? null);
    setPath(path.slice(0, -1));
    setQuery("");
    inputRef.current?.focus({ preventScroll: true });
  };
  const choose = (found: Found, event: MouseEvent<HTMLElement>): void => {
    const { item } = found;
    if (item.disabled === true) {
      event.preventDefault();
      return;
    }
    if (item.items !== undefined) {
      event.preventDefault();
      setPath([...path, ...found.path.map((above) => above.id), item.id]);
      change("");
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    item.onSelect?.();
    onSelect?.(item, event);
    /* A link opened in a new tab leaves this one as it is. */
    if (item.keepOpen === true || event.ctrlKey || event.metaKey || event.shiftKey) return;
    onDone();
  };

  const chooseAction = (
    item: CommandItem,
    action: CommandAction,
    event: MouseEvent<HTMLElement>
  ): void => {
    action.onSelect?.();
    onSelect?.(item, event, action);
    if (item.keepOpen !== true) onDone();
  };

  /** Goes along a row, from the item to its actions. `false` leaves the key to the text. */
  const moveAlong = (step: 1 | -1, input: HTMLInputElement): boolean => {
    const actions = active?.item.actions ?? [];
    if (active === undefined || actions.length === 0) return false;
    const at = activeAction === undefined ? -1 : actions.indexOf(activeAction);
    const atEnd = input.selectionStart === query.length && input.selectionEnd === query.length;
    if (at === -1 && (step === -1 || !atEnd)) return false;
    byKey.current = true;
    const next = actions[Math.min(at + step, actions.length - 1)];
    setWanted(active.item.id, next?.id ?? null);
    return true;
  };

  const move = (to: number): void => {
    if (enabled.length === 0) return;
    byKey.current = true;
    const next = enabled[((to % enabled.length) + enabled.length) % enabled.length];
    setWanted(next?.item.id ?? null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.nativeEvent.isComposing) return;
    const at = active === undefined ? -1 : enabled.indexOf(active);
    if (event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowUp") move(at - 1);
    else if (event.key === "PageDown") move(Math.min(at + 8, enabled.length - 1));
    else if (event.key === "PageUp") move(Math.max(at - 8, 0));
    else if (event.key === "Home" && event.ctrlKey) move(0);
    else if (event.key === "End" && event.ctrlKey) move(enabled.length - 1);
    else if (
      (event.key === "ArrowRight" || event.key === "ArrowLeft") &&
      !(event.shiftKey || event.ctrlKey || event.metaKey || event.altKey)
    ) {
      const forward = readDirection(event.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight";
      if (!moveAlong(event.key === forward ? 1 : -1, event.currentTarget)) return;
    } else if (event.key === "Enter") {
      /* A real click, so that a link goes where links go, with the keys that open a new tab. */
      listRef.current?.querySelector("[data-active]")?.dispatchEvent(
        new window.MouseEvent("click", {
          bubbles: true,
          cancelable: true,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
        })
      );
    } else if (event.key === "Backspace" && query === "" && path.length > 0) back();
    else return;
    event.preventDefault();
  };

  const page = pages.at(-1);
  const renderOption = (found: Found): ReactNode => {
    const { item } = found;
    const isActive = item.id === activeId && activeAction === undefined;
    const Element = item.href === undefined ? "div" : "a";
    const option = (
      <Element
        key={item.id}
        id={optionId(item)}
        role="option"
        aria-selected={isActive}
        aria-disabled={item.disabled === true || undefined}
        aria-keyshortcuts={item.shortcut
          ?.replace(/mod/i, "Control")
          .replace(
            /(^|\+)([a-z])/g,
            (_, plus: string, letter: string) => plus + letter.toUpperCase()
          )}
        {...(item.href === undefined ? {} : { href: item.href, tabIndex: -1 })}
        className={cx("uir-command-palette__option", classNames?.option)}
        data-active={isActive ? "" : undefined}
        data-disabled={item.disabled === true ? "" : undefined}
        data-destructive={item.destructive === true ? "" : undefined}
        /*
         * `mousedown`, not `pointerdown`: on iPhone Safari, cancelling `pointerdown` also cancels the
         * touch that started it, so the list cannot be scrolled from an item. A tap still reaches the
         * option, and the focus stays in the field.
         */
        onMouseDown={(event) => event.preventDefault()}
        onPointerMove={() => {
          if (item.disabled !== true && !isActive) setWanted(item.id);
        }}
        onClick={(event: MouseEvent<HTMLElement>) => choose(found, event)}
      >
        {isRenderable(item.icon) ? (
          <span className={cx("uir-command-palette__icon", classNames?.icon)} aria-hidden="true">
            {item.icon}
          </span>
        ) : null}
        <span className="uir-command-palette__text">
          <span className={cx("uir-command-palette__label", classNames?.label)}>
            {found.path.length > 0 ? (
              <span className="uir-command-palette__path">
                {found.path.map((above) => `${above.label} / `).join("")}
              </span>
            ) : null}
            {markText(item.label, searched)}
          </span>
          {item.description === undefined ? null : (
            <span className={cx("uir-command-palette__description", classNames?.description)}>
              {markText(item.description, searched)}
            </span>
          )}
        </span>
        {isRenderable(item.endAdornment) ? (
          <span className="uir-command-palette__end">{item.endAdornment}</span>
        ) : null}
        {item.shortcut === undefined ? null : (
          <Keys
            shortcut={item.shortcut}
            className={cx("uir-command-palette__shortcut", classNames?.shortcut)}
          />
        )}
        {item.items === undefined ? null : (
          <span className="uir-command-palette__more" aria-hidden="true">
            {glyph("chevron-end")}
          </span>
        )}
      </Element>
    );
    if (item.actions === undefined || item.actions.length === 0) return option;
    /* An option cannot hold a button, so each action is an option too, next to its item. */
    return (
      <div key={item.id} role="none" className="uir-command-palette__row">
        {option}
        <div role="none" className="uir-command-palette__actions">
          {item.actions.map((action) => {
            const isActiveAction = item.id === activeId && action === activeAction;
            return (
              <div
                key={action.id}
                id={optionId(item, action)}
                role="option"
                aria-label={`${item.label}, ${action.label}`}
                aria-selected={isActiveAction}
                aria-current={action.current === true || undefined}
                aria-disabled={item.disabled === true || undefined}
                className={cx("uir-command-palette__action", classNames?.action)}
                data-active={isActiveAction ? "" : undefined}
                data-current={action.current === true ? "" : undefined}
                data-disabled={item.disabled === true ? "" : undefined}
                onMouseDown={(event) => event.preventDefault()}
                onPointerMove={() => {
                  if (item.disabled !== true && !isActiveAction) setWanted(item.id, action.id);
                }}
                onClick={(event) => {
                  if (item.disabled !== true) chooseAction(item, action, event);
                }}
              >
                {isRenderable(action.icon) ? action.icon : action.label}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const preview = active === undefined ? undefined : renderPreview?.(active.item);
  return (
    <>
      <div className={cx("uir-command-palette__header", classNames?.header)}>
        {page === undefined ? (
          <span className="uir-command-palette__search" aria-hidden="true">
            {loading ? <Spinner size="1em" tone="inherit" /> : glyph("search")}
          </span>
        ) : (
          <button
            type="button"
            className={cx("uir-command-palette__page", classNames?.page)}
            aria-label={t("commandPalette.back", { page: page.label })}
            onClick={back}
          >
            {loading ? <Spinner size="1em" tone="inherit" /> : glyph("arrow-start")}
            <span>{page.label}</span>
          </button>
        )}
        <input
          ref={inputRef}
          className={cx("uir-command-palette__input", classNames?.input)}
          type="text"
          role="combobox"
          aria-label={page === undefined ? name : `${name}, ${page.label}`}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={
            active === undefined ? undefined : optionId(active.item, activeAction)
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={placeholder ?? t("commandPalette.placeholder")}
          value={query}
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className={cx("uir-command-palette__body", classNames?.body)}>
        <div className="uir-command-palette__results">
          <div
            /* A list of its own for each page, so that it comes in from the side. */
            key={path.join("/")}
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={page?.label ?? name}
            aria-busy={loading || undefined}
            className={cx("uir-command-palette__listbox", classNames?.listbox)}
            data-depth={path.length > 0 ? "" : undefined}
          >
            {sections.map(({ heading, found }) =>
              heading === undefined ? (
                found.map(renderOption)
              ) : (
                <div
                  key={`group-${heading}`}
                  role="group"
                  aria-label={heading}
                  className={cx("uir-command-palette__group", classNames?.group)}
                >
                  <div
                    className={cx("uir-command-palette__heading", classNames?.heading)}
                    aria-hidden="true"
                  >
                    {heading}
                  </div>
                  {found.map(renderOption)}
                </div>
              )
            )}
          </div>
          {rows.length > 0 ? null : (
            <div className={cx("uir-command-palette__empty", classNames?.empty)}>
              {loading
                ? t("common.loading")
                : typeof empty === "function"
                  ? empty(searched)
                  : (empty ??
                    (searched === ""
                      ? t("commandPalette.nothing")
                      : t("commandPalette.empty", { query: searched })))}
            </div>
          )}
        </div>
        {isRenderable(preview) ? (
          <div className={cx("uir-command-palette__preview", classNames?.preview)}>{preview}</div>
        ) : null}
      </div>
      {footer === null || footer === false ? null : (
        <div className={cx("uir-command-palette__footer", classNames?.footer)}>
          {footer ?? (
            <>
              <span>
                <kbd className="uir-command-palette__key">↑</kbd>
                <kbd className="uir-command-palette__key">↓</kbd>
                {t("commandPalette.move")}
              </span>
              <span>
                <kbd className="uir-command-palette__key">↵</kbd>
                {t("commandPalette.choose")}
              </span>
              {hasActions ? (
                <span>
                  <kbd className="uir-command-palette__key">←</kbd>
                  <kbd className="uir-command-palette__key">→</kbd>
                  {t("commandPalette.actions")}
                </span>
              ) : null}
              {path.length > 0 ? (
                <span>
                  <kbd className="uir-command-palette__key">⌫</kbd>
                  {t("commandPalette.goBack")}
                </span>
              ) : null}
            </>
          )}
        </div>
      )}
    </>
  );
}

/** Under their headings, in the order in which those first come. */
function sectionsOf(found: readonly Found[]): Section[] {
  const byName = new Map<string | undefined, Found[]>();
  for (const entry of found) {
    const { group } = entry.item;
    const members = byName.get(group);
    if (members === undefined) byName.set(group, [entry]);
    else members.push(entry);
  }
  return [...byName].map(([heading, members]) => ({ heading, found: members }));
}

/**
 * A search over the page for things to do and places to go, opened with Ctrl or Command and K.
 *
 * **Use when** an app has more pages and actions than fit in its menus, and people use it every day.
 *
 * **Use instead:** `SearchField` to search the content of a page, `Menu` for the actions of one thing,
 * `Combobox` for a value in a form.
 *
 * **Note:** put it in the page once, at the top. It listens for its key by itself. Show people a button for
 * it too, because nobody guesses a key.
 *
 * @example
 * ```tsx
 * import { CommandPalette } from "uireload/components/command-palette";
 *
 * <CommandPalette
 *   items={[
 *     { id: "orders", label: "Orders", group: "Pages", href: "/orders" },
 *     { id: "new", label: "New invoice", group: "Actions", onSelect: () => console.log("new") },
 *     {
 *       id: "theme",
 *       label: "Change theme",
 *       group: "Actions",
 *       items: [
 *         { id: "light", label: "Light" },
 *         { id: "dark", label: "Dark" },
 *       ],
 *     },
 *   ]}
 * />;
 * ```
 */
export const CommandPalette = forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(inProps, ref) {
    const {
      items,
      display = "dialog",
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      hotkey = "mod+k",
      bindShortcuts = false,
      onSelect,
      query,
      onQueryChange,
      filter,
      searchInside,
      maxResults,
      loading,
      recent,
      empty,
      renderPreview,
      footer,
      placeholder,
      label,
      size = "md",
      messages,
      classNames,
      className,
      ...rest
    } = useDefaultProps("CommandPalette", inProps);
    const t = useTranslator(messages);
    const name = label ?? t("commandPalette.label");
    const inline = display === "inline";
    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    useHotkey(hotkey ?? "", () => setOpen(!open), {
      enabled: !inline && hotkey !== null && hotkey !== "",
      inFields: true,
    });

    const body = (
      <Body
        items={items}
        name={name}
        onDone={() => {
          if (!inline) setOpen(false);
        }}
        onSelect={onSelect}
        query={query}
        onQueryChange={onQueryChange}
        filter={filter}
        searchInside={searchInside}
        maxResults={maxResults}
        loading={loading}
        recent={recent}
        empty={empty}
        renderPreview={renderPreview}
        footer={footer}
        placeholder={placeholder}
        messages={messages}
        classNames={classNames}
      />
    );
    const shared = {
      ...rest,
      "data-size": size,
      "data-preview": renderPreview === undefined ? undefined : "",
    };
    const classes = cx("uir-command-palette", classNames?.root, className);
    return (
      <>
        {bindShortcuts
          ? flatten(items, true).map(({ item }) =>
              item.shortcut === undefined ||
              item.disabled === true ||
              open ||
              (item.onSelect === undefined && item.href === undefined) ? null : (
                <Binding
                  key={item.id}
                  keys={item.shortcut}
                  onPress={() => {
                    if (item.onSelect !== undefined) item.onSelect();
                    else if (item.href !== undefined) window.location.assign(item.href);
                  }}
                />
              )
            )
          : null}
        {inline ? (
          <div {...shared} ref={ref} className={classes} data-display="inline">
            {body}
          </div>
        ) : (
          <Dialog
            {...shared}
            ref={ref}
            open={open}
            onOpenChange={setOpen}
            label={name}
            messages={messages}
            className={classes}
            data-display="dialog"
          >
            <DialogContent className="uir-command-palette__surface">{body}</DialogContent>
          </Dialog>
        )}
      </>
    );
  }
);
