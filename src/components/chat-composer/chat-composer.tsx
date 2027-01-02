/** ChatComposer: the field to write a message in. Built on `Textbox`, `IconButton` and `Button`. */

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { useAnnounce } from "../../internal/use-announce";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  useControllableState,
  useDefaultProps,
  useLocale,
  useSafeId,
  useTranslator,
  accepts,
  formatSize,
  sameFile,
  numberFormat,
} from "../../internal";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { Textbox } from "../textbox";
import type {
  ChatComposerProps,
  ChatFileRejectReason,
  ChatSuggestion,
} from "./chat-composer.types";

/** A picture of an image file, whose temporary address is given back when it is no longer shown. */
function Preview({ file }: { file: File }) {
  const [address, setAddress] = useState<string>();
  useEffect(() => {
    if (!file.type.startsWith("image/") || typeof URL.createObjectURL !== "function") return;
    const url = URL.createObjectURL(file);
    setAddress(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return address === undefined ? glyph("file") : <img src={address} alt="" />;
}

/** The count shows once this much of `maxLength` is used. */
const NEAR_LIMIT = 0.8;

/**
 * A field that grows with a message, with buttons to attach, send and stop.
 *
 * **Use when** people write to each other or to an assistant, under a `Chat`.
 *
 * **Use instead:** `Textbox` with `multiline` for a longer text in a form.
 *
 * **Note:** the field is empty again after `onSend`. Return `false` from it to keep the text.
 *
 * @example
 * ```tsx
 * import { ChatComposer } from "uireload/components/chat-composer";
 *
 * <ChatComposer
 *   placeholder="Write a message"
 *   attachable
 *   suggestions={["Where is my order?", "I want to return something"]}
 *   onSend={({ text, files }) => console.log(text, files.length)}
 * />;
 * ```
 */
export const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(
  function ChatComposer(inProps, ref) {
    const {
      onSend,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      label: labelProp,
      sendOn = "enter",
      responding = false,
      onStop,
      sending = false,
      attachable = false,
      files: filesProp,
      onFilesChange,
      accept,
      maxFiles = 10,
      maxFileSize,
      onFileReject,
      suggestions = [],
      suggestionAction = "send",
      startActions,
      endActions,
      hint,
      layout = "inline",
      variant = "outline",
      tone = "primary",
      size = "md",
      minRows = 1,
      maxRows = 8,
      maxLength,
      disabled = false,
      placeholder,
      messages,
      className,
      classNames,
      style,
      onKeyDown,
      onPaste,
      ...rest
    } = useDefaultProps("ChatComposer", inProps);
    const locale = useLocale(undefined);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const id = useSafeId("uir-chat-composer");
    const label = labelProp ?? t("chatComposer.label");

    const [value, setValue] = useControllableState<string>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const [files, setFiles] = useControllableState<readonly File[]>({
      value: filesProp,
      defaultValue: [],
      onChange: (next) => onFilesChange?.([...next]),
    });
    const [error, setError] = useState<string | null>(null);
    const [over, setOver] = useState(false);
    const depth = useRef(0);
    const inputRef = useRef<HTMLTextAreaElement | null>(null);
    const chooserRef = useRef<HTMLInputElement | null>(null);

    const text = value.trim();
    const letters = value.length;
    const tooLong = maxLength !== undefined && letters > maxLength;
    const canSend =
      !disabled && !sending && !responding && !tooLong && (text !== "" || files.length > 0);
    const stops = responding && onStop !== undefined;

    const send = (what: string, withField: boolean): void => {
      const kept = onSend({ text: what, files: withField ? [...files] : [] }) === false;
      setError(null);
      if (kept || !withField) return;
      setValue("");
      if (files.length > 0) setFiles([]);
    };
    const press = (): void => {
      if (stops) onStop();
      else if (canSend) send(text, true);
      inputRef.current?.focus({ preventScroll: true });
    };

    const add = (incoming: readonly File[]): void => {
      if (disabled || !attachable || incoming.length === 0) return;
      const next = [...files];
      let problem: string | null = null;
      const refuse = (file: File, reason: ChatFileRejectReason, why: string): void => {
        problem = why;
        onFileReject?.(file, reason);
      };
      for (const file of incoming) {
        if (next.some((other) => sameFile(other, file))) continue;
        if (!accepts(file, accept)) {
          refuse(file, "type", t("fileUpload.wrongType", { name: file.name }));
        } else if (maxFileSize !== undefined && file.size > maxFileSize) {
          const max = formatSize(maxFileSize, locale);
          refuse(file, "too-large", t("fileUpload.tooLarge", { name: file.name, max }));
        } else if (next.length >= maxFiles) {
          refuse(
            file,
            "too-many",
            maxFiles === 1 ? t("fileUpload.tooManyOne") : t("fileUpload.tooMany", { max: maxFiles })
          );
        } else {
          next.push(file);
        }
      }
      if (next.length !== files.length) setFiles(next);
      setError(problem);
      if (problem !== null) announce(problem);
    };
    const remove = (file: File): void => {
      setFiles(files.filter((other) => other !== file));
      setError(null);
      inputRef.current?.focus({ preventScroll: true });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
      onKeyDown?.(event);
      /* Enter while composing accepts the composed text. */
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === "Escape" && stops) {
        event.preventDefault();
        onStop();
        return;
      }
      if (event.key !== "Enter") return;
      const withMod = event.ctrlKey || event.metaKey;
      const sends = sendOn === "enter" ? !event.shiftKey && !event.altKey : withMod;
      if (!sends) return;
      event.preventDefault();
      if (canSend) send(text, true);
    };
    const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>): void => {
      onPaste?.(event);
      const pasted = [...event.clipboardData.files];
      if (event.defaultPrevented || !attachable || pasted.length === 0) return;
      event.preventDefault();
      add(pasted);
    };

    const takesDrop = (event: DragEvent): boolean =>
      attachable && [...event.dataTransfer.types].includes("Files");
    const drop = {
      onDragEnter: (event: DragEvent) => {
        if (!takesDrop(event)) return;
        event.preventDefault();
        depth.current += 1;
        if (!disabled) setOver(true);
      },
      onDragOver: (event: DragEvent) => {
        if (takesDrop(event)) event.preventDefault();
      },
      onDragLeave: () => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      },
      /* Also when it is disabled, or the browser would leave the page to open the file. */
      onDrop: (event: DragEvent) => {
        if (!takesDrop(event)) return;
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        add([...event.dataTransfer.files]);
      },
    };

    const buttonSize = size === "lg" ? "md" : "sm";
    const start =
      attachable || isRenderable(startActions) ? (
        <div className="uir-chat-composer__start">
          {attachable ? (
            <>
              <IconButton
                size={buttonSize}
                variant="ghost"
                tone="neutral"
                aria-label={t("chatComposer.attach")}
                title={t("chatComposer.attach")}
                disabled={disabled}
                className={cx("uir-chat-composer__attach", classNames?.attach)}
                onClick={() => chooserRef.current?.click()}
              >
                {glyph("attach")}
              </IconButton>
              <input
                ref={chooserRef}
                type="file"
                hidden
                aria-label={t("chatComposer.attach")}
                accept={accept}
                multiple={maxFiles > 1}
                onChange={(event) => {
                  add([...(event.target.files ?? [])]);
                  /* The same file can be chosen again after it was removed. */
                  event.target.value = "";
                  inputRef.current?.focus({ preventScroll: true });
                }}
              />
            </>
          ) : null}
          {startActions}
        </div>
      ) : null;

    const showCount = maxLength !== undefined && letters >= maxLength * NEAR_LIMIT;
    const end = (
      <div className="uir-chat-composer__end">
        {showCount ? (
          <span
            id={`${id}-count`}
            className={cx("uir-chat-composer__counter", classNames?.counter)}
            data-over={tooLong ? "" : undefined}
          >
            {t("textbox.count", {
              count: numberFormat(locale).format(letters),
              max: numberFormat(locale).format(maxLength),
            })}
          </span>
        ) : null}
        {endActions}
        <IconButton
          size={buttonSize}
          variant="solid"
          tone={stops ? "neutral" : tone}
          aria-label={stops ? t("chatComposer.stop") : t("chatComposer.send")}
          title={stops ? t("chatComposer.stop") : t("chatComposer.send")}
          loading={sending}
          disabled={!stops && !sending && !canSend}
          className={cx("uir-chat-composer__send", classNames?.send)}
          data-stop={stops ? "" : undefined}
          onClick={press}
        >
          <span className="uir-chat-composer__glyphs">
            {glyph("arrow-up", "uir-chat-composer__send-glyph")}
            {glyph("stop", "uir-chat-composer__stop-glyph")}
          </span>
        </IconButton>
      </div>
    );

    const described = [
      rest["aria-describedby"],
      isRenderable(hint) ? `${id}-hint` : undefined,
      showCount ? `${id}-count` : undefined,
      error === null ? undefined : `${id}-error`,
    ].filter((part) => part !== undefined);

    return (
      <div
        className={cx("uir-chat-composer", classNames?.root, className)}
        style={style}
        data-layout={layout}
        data-variant={variant}
        data-tone={tone}
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-invalid={tooLong ? "" : undefined}
        data-over={over ? "" : undefined}
        {...drop}
      >
        {suggestions.length > 0 ? (
          <div
            role="group"
            aria-label={t("chatComposer.suggestions")}
            className={cx("uir-chat-composer__suggestions", classNames?.suggestions)}
          >
            {suggestions.map((entry) => {
              const suggestion: ChatSuggestion =
                typeof entry === "string" ? { label: entry } : entry;
              const words = suggestion.value ?? suggestion.label;
              return (
                <Button
                  key={suggestion.label}
                  size="sm"
                  variant="outline"
                  tone="neutral"
                  startIcon={suggestion.icon}
                  disabled={disabled || (suggestionAction === "send" && (responding || sending))}
                  className="uir-chat-composer__suggestion"
                  onClick={() => {
                    if (suggestionAction === "fill") setValue(words);
                    else send(words, false);
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                >
                  {suggestion.label}
                </Button>
              );
            })}
          </div>
        ) : null}
        <div className={cx("uir-chat-composer__box", classNames?.box)}>
          {files.length > 0 ? (
            <ul
              aria-label={t("fileUpload.list")}
              className={cx("uir-chat-composer__files", classNames?.files)}
            >
              {files.map((file) => (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className={cx("uir-chat-composer__file", classNames?.file)}
                >
                  <span className="uir-chat-composer__preview" aria-hidden="true">
                    <Preview file={file} />
                  </span>
                  <span className="uir-chat-composer__file-text">
                    <bdi className="uir-chat-composer__file-name">{file.name}</bdi>
                    <span className="uir-chat-composer__file-size">
                      {formatSize(file.size, locale)}
                    </span>
                  </span>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    tone="neutral"
                    aria-label={t("fileUpload.remove", { name: file.name })}
                    disabled={disabled}
                    onClick={() => remove(file)}
                  >
                    {glyph("close")}
                  </IconButton>
                </li>
              ))}
            </ul>
          ) : null}
          <div className={cx("uir-chat-composer__bar", classNames?.bar)}>
            {start}
            <Textbox
              dir="auto"
              {...rest}
              ref={composeRefs<HTMLInputElement | HTMLTextAreaElement>(inputRef, ref)}
              multiline
              fullWidth
              size={size}
              minRows={minRows}
              maxRows={maxRows}
              value={value}
              onValueChange={setValue}
              disabled={disabled}
              placeholder={placeholder ?? t("chatComposer.placeholder")}
              aria-label={rest["aria-labelledby"] === undefined ? label : undefined}
              aria-describedby={described.length === 0 ? undefined : described.join(" ")}
              aria-invalid={tooLong || undefined}
              className="uir-chat-composer__field"
              classNames={{ input: cx("uir-chat-composer__input", classNames?.input) }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
            />
            {end}
          </div>
          {over ? (
            <div className="uir-chat-composer__drop" aria-hidden="true">
              {glyph("upload")}
              {t("fileUpload.dropNow")}
            </div>
          ) : null}
        </div>
        {error === null ? null : (
          <div id={`${id}-error`} className={cx("uir-chat-composer__error", classNames?.error)}>
            {error}
          </div>
        )}
        {isRenderable(hint) ? (
          <div id={`${id}-hint`} className={cx("uir-chat-composer__hint", classNames?.hint)}>
            {hint}
          </div>
        ) : null}
      </div>
    );
  }
);
