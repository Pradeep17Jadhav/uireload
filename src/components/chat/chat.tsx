/** Chat: messages that keep the newest in view. Built on `Avatar`, `Button` and `Skeleton`. */

import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { announce } from "../../announce";
import {
  cssLength,
  cx,
  glyph,
  isRenderable,
  useDefaultProps,
  useIsomorphicLayoutEffect,
  useLocale,
  useTranslator,
  longDate,
} from "../../internal";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Skeleton } from "../skeleton";
import type { ChatMessage, ChatProps } from "./chat.types";

/** This close to the end counts as being there. */
const NEAR_END = 24;
/** This close to the top, earlier messages are fetched. */
const NEAR_TOP = 80;

/** The day of a moment in the reader's time: `2026-03-15`. A moment without a zone is taken as it is. */
function dayOf(dateTime: string | undefined): string | null {
  if (dateTime === undefined) return null;
  if (!/T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(dateTime)) {
    return /^\d{4}-\d{2}-\d{2}/.exec(dateTime)?.[0] ?? null;
  }
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return null;
  const two = (value: number): string => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = [words[0], words.length > 1 ? words.at(-1) : undefined];
  return letters
    .map((word) => (word === undefined ? "" : (Array.from(word)[0] ?? "")))
    .join("")
    .toUpperCase();
}

function togetherWith(
  before: ChatMessage | undefined,
  item: ChatMessage,
  minutes: number
): boolean {
  if (before === undefined || item.from === "system") return false;
  if (before.from !== item.from || before.author !== item.author) return false;
  if (before.dateTime === undefined || item.dateTime === undefined) return true;
  const gap = new Date(item.dateTime).getTime() - new Date(before.dateTime).getTime();
  return Number.isNaN(gap) || gap <= minutes * 60_000;
}

/**
 * A conversation: messages in groups and days, which stays at the newest one while the reader is there.
 *
 * **Use when** people write to each other, or to an assistant.
 *
 * **Use instead:** `NotificationList` for messages nobody answers, `Timeline` for what happened.
 *
 * **Note:** it fills the height of its container, so give that or `height` a size. Text is shown as it is.
 * For Markdown, pass `renderMessage` with a library of your own.
 *
 * @example
 * ```tsx
 * import { Chat } from "uireload/components/chat";
 * import { ChatComposer } from "uireload/components/chat-composer";
 *
 * <Chat
 *   label="Chat with support"
 *   height={480}
 *   items={[
 *     { id: "1", from: "other", author: "Asha Rao", content: "How can I help?", time: "14:30" },
 *     { id: "2", from: "me", content: "Where is my order?", time: "14:31", status: "read" },
 *   ]}
 *   typing="Asha is typing"
 *   composer={<ChatComposer onSend={({ text }) => console.log(text)} />}
 * />;
 * ```
 */
export const Chat = forwardRef<HTMLDivElement, ChatProps>(function Chat(inProps, ref) {
  const {
    items,
    label: labelProp,
    renderMessage,
    renderActions,
    variant = "bubble",
    layout = "sides",
    tone = "primary",
    size = "md",
    avatars = "others",
    names = "others",
    groupWithin = 5,
    showDays = true,
    unreadFrom,
    typing = false,
    typingAvatar,
    loading = false,
    onLoadEarlier,
    loadingEarlier = false,
    empty,
    onRetry,
    followLatest = true,
    onAtLatestChange,
    header,
    composer,
    height,
    contentWidth,
    locale: localeProp,
    messages,
    className,
    classNames,
    style,
    ...rest
  } = useDefaultProps("Chat", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const label = labelProp ?? t("chat.label");

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  /* ---- Staying at the newest message ------------------------------------- */

  const [atLatest, setAtLatest] = useState(true);
  const atEnd = useRef(true);
  const lastTop = useRef(0);
  /* How far the view was from the end, which stays the same when messages come in above it. */
  const fromEnd = useRef(0);
  const tellAtLatest = useRef(onAtLatestChange);
  tellAtLatest.current = onAtLatestChange;
  const [missed, setMissed] = useState(0);

  const settle = useCallback((end: boolean) => {
    if (atEnd.current === end) return;
    atEnd.current = end;
    setAtLatest(end);
    if (end) setMissed(0);
    tellAtLatest.current?.(end);
  }, []);
  const toLatest = useCallback((smooth: boolean) => {
    const node = scrollerRef.current;
    if (node === null) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (smooth && !calm && typeof node.scrollTo === "function") {
      node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    } else {
      node.scrollTop = node.scrollHeight;
    }
  }, []);

  const first = items[0]?.id;
  const known = useRef<{ first: string | undefined; ids: Set<string> }>({
    first: undefined,
    ids: new Set(),
  });
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const asked = useRef<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    const node = scrollerRef.current;
    const before = known.current;
    /* With no message in common it is another conversation, which starts at its end like the first. */
    const start = !items.some((item) => before.ids.has(item.id));
    const at = items.findIndex((item) => item.id === before.first);
    /* Everything after the last one that was there is new. What came in above is only earlier. */
    const added = start
      ? []
      : items.slice(Math.max(at, 0)).filter((item) => !before.ids.has(item.id));
    known.current = { first, ids: new Set(items.map((item) => item.id)) };
    if (node === null) return;

    if (start) toLatest(false);
    else if (at > 0) node.scrollTop = node.scrollHeight - fromEnd.current;
    if (added.length > 0) {
      setFresh(new Set(added.map((item) => item.id)));
      const mine = added.at(-1)?.from === "me";
      if (followLatest && (atEnd.current || mine)) {
        atEnd.current = true;
        setAtLatest(true);
        toLatest(true);
      } else {
        const others = added.filter((item) => item.from === "other").length;
        setMissed((count) => count + others);
      }
    }
    fromEnd.current = node.scrollHeight - node.scrollTop;
  }, [items, first, followLatest, toLatest]);

  /* Dots, a picture that loads, a text that arrives word by word: whatever grows at the end is followed. */
  useEffect(() => {
    const node = scrollerRef.current;
    const list = listRef.current;
    if (node === null || list === null || typeof ResizeObserver === "undefined") return;
    let height = list.offsetHeight;
    const observer = new ResizeObserver(() => {
      const grew = list.offsetHeight - height;
      height = list.offsetHeight;
      if (atEnd.current && followLatest) toLatest(grew > NEAR_END);
      fromEnd.current = node.scrollHeight - node.scrollTop;
    });
    observer.observe(list);
    observer.observe(node);
    return () => observer.disconnect();
  }, [followLatest, toLatest]);

  useEffect(() => {
    if (!loadingEarlier) asked.current = null;
  }, [loadingEarlier, first]);
  const askEarlier = (): void => {
    if (onLoadEarlier === undefined || loadingEarlier || asked.current === (first ?? "")) return;
    asked.current = first ?? "";
    onLoadEarlier();
  };

  const onScroll = (): void => {
    const node = scrollerRef.current;
    if (node === null) return;
    const left = node.scrollHeight - node.scrollTop - node.clientHeight;
    /* Only a move up leaves the end. On its way down, and as messages come in, it is still going there. */
    if (left <= NEAR_END) settle(true);
    else if (node.scrollTop < lastTop.current) settle(false);
    if (node.scrollTop < NEAR_TOP && node.scrollTop < lastTop.current) askEarlier();
    lastTop.current = node.scrollTop;
    fromEnd.current = node.scrollHeight - node.scrollTop;
  };

  /* ---- Reading new messages out ------------------------------------------- */

  /*
   * Not a live region: it would read a text that arrives word by word again and again, and earlier
   * messages as if they were new.
   */
  const unread = useRef<Set<string> | null>(null);
  useEffect(() => {
    const seen = unread.current;
    if (seen === null || (seen.size > 0 && !items.some((item) => seen.has(item.id)))) {
      unread.current = new Set(
        items.filter((item) => item.streaming !== true).map((item) => item.id)
      );
      return;
    }
    const at = items.findIndex((item) => unread.current?.has(item.id));
    items.forEach((item, index) => {
      if (item.streaming === true || unread.current?.has(item.id) === true) return;
      unread.current?.add(item.id);
      if (item.from === "me" || index < at) return;
      const node = [
        ...(listRef.current?.querySelectorAll<HTMLElement>("[data-uir-value]") ?? []),
      ].find((candidate) => candidate.dataset["uirValue"] === item.id);
      const text = node?.querySelector("[data-uir-said]")?.textContent ?? "";
      announce(item.author === undefined ? text : `${item.author}: ${text}`);
    });
  }, [items]);

  const isTyping = isRenderable(typing);
  const typingWords = typeof typing === "string" ? typing : t("chat.typing");
  useEffect(() => {
    if (isTyping) announce(typingWords);
  }, [isTyping, typingWords]);

  /* ---- Days --------------------------------------------------------------- */

  /* Only known in the browser. The server writes the date, and "Today" takes its place. */
  const [now, setNow] = useState<{ today: string; yesterday: string } | null>(null);
  useEffect(() => {
    const day = (back: number): string => {
      const date = new Date();
      date.setDate(date.getDate() - back);
      return dayOf(date.toISOString()) ?? "";
    };
    setNow({ today: day(0), yesterday: day(1) });
  }, [items.length]);
  const dayFormat = useMemo(() => longDate(locale), [locale]);
  const dayName = (day: string): string =>
    day === now?.today
      ? t("common.today")
      : day === now?.yesterday
        ? t("common.yesterday")
        : dayFormat.format(new Date(`${day}T00:00:00Z`));

  /* ---- Messages ----------------------------------------------------------- */

  const shows = (whose: "none" | "others" | "all", item: ChatMessage): boolean =>
    whose === "all" || (whose === "others" && item.from === "other");
  const anyAvatar = avatars !== "none";

  const renderItem = (item: ChatMessage, index: number, day: string | null): ReactNode => {
    const before = items[index - 1];
    const after = items[index + 1];
    const isUnread = item.id === unreadFrom;
    const breaks = (next: ChatMessage | undefined): boolean =>
      next === undefined ||
      next.id === unreadFrom ||
      (showDays && dayOf(next.dateTime) !== null && dayOf(next.dateTime) !== dayOf(item.dateTime));
    const starts = day !== null || isUnread || !togetherWith(before, item, groupWithin);
    const ends = breaks(after) || after === undefined || !togetherWith(item, after, groupWithin);
    const content = renderMessage?.(item) ?? item.content;
    const actions = item.actions ?? renderActions?.(item);
    const failed = item.status === "failed";
    const author = item.author ?? (item.from === "me" ? t("chat.you") : undefined);
    const showsName = starts && author !== undefined && shows(names, item);

    return (
      <Fragment key={item.id}>
        {day !== null ? (
          <div className={cx("uir-chat__day", classNames?.day)}>
            <time dateTime={day}>{dayName(day)}</time>
          </div>
        ) : null}
        {isUnread ? (
          <div className={cx("uir-chat__unread", classNames?.unread)}>
            <span>{t("chat.unread")}</span>
          </div>
        ) : null}
        {item.from === "system" ? (
          <div
            className={cx("uir-chat__system", classNames?.system)}
            data-uir-value={item.id}
            data-tone={item.tone}
            data-fresh={fresh.has(item.id) ? "" : undefined}
          >
            <span data-uir-said="">{content}</span>
            {isRenderable(item.time) ? (
              <time dateTime={item.dateTime} className={cx("uir-chat__meta", classNames?.meta)}>
                {item.time}
              </time>
            ) : null}
          </div>
        ) : (
          <div
            className={cx("uir-chat__message", classNames?.message)}
            data-uir-value={item.id}
            data-from={item.from}
            data-tone={item.tone ?? (item.from === "me" ? tone : undefined)}
            data-starts={starts ? "" : undefined}
            data-ends={ends ? "" : undefined}
            data-status={item.status}
            data-fresh={fresh.has(item.id) ? "" : undefined}
          >
            {anyAvatar && shows(avatars, item) ? (
              <div className={cx("uir-chat__avatar", classNames?.avatar)} aria-hidden="true">
                {starts
                  ? (item.avatar ?? (
                      <Avatar
                        alt=""
                        size={size === "lg" ? "md" : "sm"}
                        {...(author === undefined ? {} : { initials: initialsOf(author) })}
                      />
                    ))
                  : null}
              </div>
            ) : null}
            <div className="uir-chat__column">
              {/* Who wrote it is always there to hear, also where the side alone shows it. */}
              {author === undefined ? null : (
                <div
                  className={
                    showsName ? cx("uir-chat__author", classNames?.author) : "uir-visually-hidden"
                  }
                >
                  {author}
                </div>
              )}
              <div className="uir-chat__line">
                <div className={cx("uir-chat__bubble", classNames?.bubble)}>
                  <div
                    className={cx("uir-chat__text", classNames?.text)}
                    dir="auto"
                    data-plain={
                      typeof content === "string" || typeof content === "number" ? "" : undefined
                    }
                    data-streaming={item.streaming === true ? "" : undefined}
                    data-uir-said=""
                  >
                    {content}
                    {item.streaming === true ? (
                      <span className="uir-chat__cursor" aria-hidden="true" />
                    ) : null}
                  </div>
                  {isRenderable(item.attachments) ? (
                    <div className="uir-chat__attachments">{item.attachments}</div>
                  ) : null}
                </div>
                {isRenderable(actions) && item.streaming !== true ? (
                  <div className={cx("uir-chat__actions", classNames?.actions)}>{actions}</div>
                ) : null}
              </div>
              {isRenderable(item.footer) ? (
                <div className={cx("uir-chat__footer", classNames?.footer)}>{item.footer}</div>
              ) : null}
              {failed ? (
                <div className={cx("uir-chat__error", classNames?.error)}>
                  {glyph("warning")}
                  <span>{item.error ?? t("chat.failed")}</span>
                  {onRetry === undefined ? null : (
                    <Button size="sm" variant="ghost" tone="danger" onClick={() => onRetry(item)}>
                      {t("chat.retry")}
                    </Button>
                  )}
                </div>
              ) : ends && (isRenderable(item.time) || item.status !== undefined) ? (
                <div className={cx("uir-chat__meta", classNames?.meta)}>
                  {isRenderable(item.time) ? (
                    <time dateTime={item.dateTime}>{item.time}</time>
                  ) : null}
                  {item.status === undefined ? null : (
                    <span className="uir-chat__status" data-status={item.status}>
                      {glyph(
                        item.status === "sending"
                          ? "clock"
                          : item.status === "sent"
                            ? "check"
                            : "check-double"
                      )}
                      <span className="uir-visually-hidden">{t(`chat.${item.status}`)}</span>
                    </span>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </Fragment>
    );
  };

  /* A day is a box of its own, so that its name is pushed out by the next one instead of covered by it. */
  const sections: { key: string; items: ReactNode[] }[] = [];
  let lastDay: string | null = null;
  for (const [index, item] of items.entries()) {
    const day = showDays ? dayOf(item.dateTime) : null;
    const newDay = day !== null && day !== lastDay;
    if (sections.length === 0 || newDay) {
      const key = day ?? "start";
      const seen = sections.filter((section) => section.key.startsWith(key)).length;
      sections.push({ key: seen === 0 ? key : `${key}-${seen}`, items: [] });
    }
    if (day !== null) lastDay = day;
    sections.at(-1)?.items.push(renderItem(item, index, newDay ? day : null));
  }

  const waiting = loading && items.length === 0;
  const wait = (
    <div className="uir-chat__waiting" aria-hidden="true">
      {(["other", "me", "other"] as const).map((from, index) => (
        <div key={index} className="uir-chat__message" data-from={from} data-starts="" data-ends="">
          {avatars === "all" || (avatars === "others" && from === "other") ? (
            <div className="uir-chat__avatar">
              <Skeleton variant="circular" width={32} height={32} />
            </div>
          ) : null}
          <div className="uir-chat__column">
            <Skeleton variant="rounded" width={["14rem", "10rem", "18rem"][index]} height={44} />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-chat", classNames?.root, className)}
      style={{
        ...(height === undefined ? {} : { blockSize: cssLength(height) }),
        ...(contentWidth === undefined
          ? {}
          : { ["--uir-chat-content-width" as string]: cssLength(contentWidth) }),
        ...style,
      }}
      data-variant={variant}
      data-layout={layout}
      data-size={size}
    >
      {isRenderable(header) ? (
        <div className={cx("uir-chat__header", classNames?.header)}>{header}</div>
      ) : null}
      <div className="uir-chat__frame">
        <div
          ref={scrollerRef}
          className={cx("uir-chat__scroller", classNames?.scroller)}
          role="region"
          aria-label={label}
          aria-busy={loading || loadingEarlier || undefined}
          tabIndex={0}
          onScroll={onScroll}
        >
          <div ref={listRef} className={cx("uir-chat__list", classNames?.list)}>
            {onLoadEarlier !== undefined && items.length > 0 ? (
              <div className={cx("uir-chat__earlier", classNames?.earlier)}>
                <Button
                  size="sm"
                  variant="ghost"
                  tone="neutral"
                  loading={loadingEarlier}
                  onClick={() => {
                    asked.current = null;
                    askEarlier();
                  }}
                >
                  {t("chat.earlier")}
                </Button>
              </div>
            ) : null}
            {waiting ? (
              <>
                <span className="uir-visually-hidden">{t("chat.loading")}</span>
                {wait}
              </>
            ) : null}
            {!waiting && items.length === 0 && !isTyping ? (
              <div className={cx("uir-chat__empty", classNames?.empty)}>
                {empty ?? t("chat.empty")}
              </div>
            ) : null}
            {sections.map((section) => (
              <div key={section.key} className="uir-chat__section">
                {section.items}
              </div>
            ))}
            {isTyping ? (
              <div
                className={cx("uir-chat__message", "uir-chat__typing", classNames?.typing)}
                data-from="other"
                data-starts=""
                data-ends=""
              >
                {avatars !== "none" && isRenderable(typingAvatar) ? (
                  <div className="uir-chat__avatar" aria-hidden="true">
                    {typingAvatar}
                  </div>
                ) : null}
                <div className="uir-chat__bubble">
                  <span className="uir-chat__dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  {typing === true ? null : (
                    <span className="uir-chat__typing-text" aria-hidden="true">
                      {typing}
                    </span>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <div className="uir-chat__latest-place" data-shown={atLatest ? undefined : ""}>
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            className={cx("uir-chat__latest", classNames?.latest)}
            startIcon={glyph("arrow-up")}
            aria-hidden={atLatest || undefined}
            tabIndex={atLatest ? -1 : undefined}
            onClick={() => {
              toLatest(true);
              scrollerRef.current?.focus({ preventScroll: true });
            }}
          >
            {missed === 0
              ? t("chat.latest")
              : missed === 1
                ? t("chat.newMessagesOne")
                : t("chat.newMessages", { count: missed })}
          </Button>
        </div>
      </div>
      {isRenderable(composer) ? (
        <div className={cx("uir-chat__composer", classNames?.composer)}>{composer}</div>
      ) : null}
    </div>
  );
});
