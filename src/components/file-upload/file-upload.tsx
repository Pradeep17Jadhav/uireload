/** FileUpload: choose, drop or paste files, check them, and follow them as they upload. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  withStatus,
  partProps,
  statusGlyph,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  useLocale,
  accepts,
  formatSize,
  sameFile,
} from "../../internal";
import { Loader } from "../loader";
import type {
  FileUploadItem,
  FileUploadProps,
  FileUploadRejection,
  FileUploadRejectReason,
} from "./file-upload.types";

/** A picture of an image file, whose temporary address is given back when it is no longer shown. */
function Preview({ file, src }: { file: File | undefined; src: string | undefined }) {
  const [local, setLocal] = useState<string>();
  useEffect(() => {
    if (src !== undefined || file === undefined || typeof URL.createObjectURL !== "function") {
      return;
    }
    const url = URL.createObjectURL(file);
    setLocal(url);
    return () => URL.revokeObjectURL(url);
  }, [file, src]);
  const address = src ?? local;
  return address === undefined ? glyph("file") : <img src={address} alt="" />;
}

/**
 * A place to choose, drop or paste files, with checks on type and size and a list of what was added.
 *
 * **Use when** a form or page takes attachments, documents or pictures.
 *
 * **Use instead:** `Textbox` for a link to a file that is already online.
 *
 * **Note:** pass `upload` and each file is sent as it is added, with progress, cancel and retry.
 * Without it the list only holds the files: read them in `onValueChange`, or set `name` to submit
 * them with a form.
 *
 * @example
 * ```tsx
 * import { FileUpload } from "uireload/components/file-upload";
 *
 * <FileUpload
 *   label="Receipts"
 *   hint="PDF or image, up to 5 MB each"
 *   accept="application/pdf,image/*"
 *   multiple
 *   maxSize={5_000_000}
 *   upload={async (file, { signal }) => {
 *     await fetch("/receipts", { method: "POST", body: file, signal });
 *   }}
 * />;
 * ```
 */
export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  function FileUpload(inProps, ref) {
    const field = useFieldContext();
    const {
      value,
      defaultValue = [],
      onValueChange,
      onFilesAdd,
      onReject,
      onRemove,
      upload,
      accept,
      multiple = false,
      maxFiles: maxFilesProp,
      maxSize,
      minSize,
      validate,
      directory = false,
      variant = "dropzone",
      label,
      prompt,
      hint,
      helperText,
      icon,
      showList = true,
      layout = "rows",
      previews = true,
      itemActions,
      invalid: invalidProp = field?.invalid ?? false,
      status: statusProp,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      tone = "primary",
      size = "md",
      locale: localeProp,
      name,
      messages,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      ...rest
    } = useDefaultProps("FileUpload", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const generated = useSafeId("uir-file");
    const id = idProp ?? field?.id ?? generated;

    const [items, setItems, resetItems] = useControllableState<readonly FileUploadItem[]>({
      value,
      defaultValue,
      onChange: (next) => onValueChange?.([...next]),
    });
    /* A folder holds several files, so choosing one is choosing several. */
    const many = multiple || directory;
    const maxFiles = maxFilesProp ?? (many ? undefined : 1);
    const [rejections, setRejections] = useState<readonly FileUploadRejection[]>([]);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const listRef = useRef<HTMLUListElement | null>(null);
    const count = useRef(0);

    /* One controller per running upload, so that each can be cancelled by itself. */
    const running = useRef(new Map<string, AbortController>());
    useEffect(() => {
      const controllers = running.current;
      return () => {
        for (const controller of controllers.values()) controller.abort();
        controllers.clear();
      };
    }, []);

    useFormReset(inputRef, () => {
      if (value === undefined) {
        for (const controller of running.current.values()) controller.abort();
        running.current.clear();
      }
      setRejections([]);
      resetItems();
    });

    const patch = useCallback(
      (itemId: string, change: Partial<FileUploadItem>) => {
        setItems((list) =>
          list.some((item) => item.id === itemId)
            ? list.map((item) => (item.id === itemId ? { ...item, ...change } : item))
            : list
        );
      },
      [setItems]
    );

    const send = (itemId: string, file: File): void => {
      if (upload === undefined) return;
      const controller = new AbortController();
      running.current.set(itemId, controller);
      const { signal } = controller;
      const finish = (change: Partial<FileUploadItem>): void => {
        running.current.delete(itemId);
        if (!signal.aborted) patch(itemId, change);
      };
      const start = async (): Promise<{ url?: string | undefined } | undefined> =>
        (await upload(file, {
          signal,
          onProgress: (percent) => {
            if (!signal.aborted) patch(itemId, { progress: Math.min(100, Math.max(0, percent)) });
          },
        })) as { url?: string | undefined } | undefined;
      /* An `async` function, so an `upload` that throws right away is a failure like any other. */
      start().then(
        (result) =>
          finish({
            status: "done",
            progress: undefined,
            ...(result?.url === undefined ? {} : { url: result.url }),
          }),
        (error: unknown) =>
          finish({
            status: "error",
            progress: undefined,
            error:
              error instanceof Error && error.message !== ""
                ? error.message
                : t("fileUpload.failed"),
          })
      );
    };

    const add = (files: readonly File[]): void => {
      if (disabled) return;
      const accepted: FileUploadItem[] = [];
      const refused: FileUploadRejection[] = [];
      /* A single field swaps its file for the new one instead of being full. */
      const replacing = !many;
      const limit = replacing ? 1 : (maxFiles ?? Number.POSITIVE_INFINITY);
      const room = replacing ? 1 : limit - items.length;

      for (const file of files) {
        const refuse = (reason: FileUploadRejectReason, message: string): void => {
          refused.push({ file, reason, message });
        };
        const known = [...(replacing ? [] : items), ...accepted];
        if (!accepts(file, accept)) {
          refuse("type", t("fileUpload.wrongType", { name: file.name }));
        } else if (maxSize !== undefined && file.size > maxSize) {
          refuse(
            "too-large",
            t("fileUpload.tooLarge", { name: file.name, max: formatSize(maxSize, locale) })
          );
        } else if (minSize !== undefined && file.size < minSize) {
          refuse(
            "too-small",
            t("fileUpload.tooSmall", { name: file.name, min: formatSize(minSize, locale) })
          );
        } else if (known.some((item) => sameFile(item.file, file))) {
          refuse("duplicate", t("fileUpload.duplicate", { name: file.name }));
        } else {
          /* Last, because it is the caller's own work and may be slow. */
          const problem = validate?.(file);
          if (problem !== undefined && problem !== null) {
            refuse("custom", problem);
            continue;
          }
          if (accepted.length >= room) {
            refuse(
              "too-many",
              limit === 1 ? t("fileUpload.tooManyOne") : t("fileUpload.tooMany", { max: limit })
            );
            continue;
          }
          accepted.push({
            id: `${id}-file-${(count.current += 1)}`,
            name: file.name,
            file,
            size: file.size,
            type: file.type,
            status: upload === undefined ? "ready" : "uploading",
          });
        }
      }

      setRejections(refused);
      if (refused.length > 0) onReject?.(refused);
      if (accepted.length === 0) return;
      if (replacing) {
        for (const controller of running.current.values()) controller.abort();
        running.current.clear();
      }
      setItems((list) => (replacing ? accepted : [...list, ...accepted]));
      const added = accepted.map((item) => item.file as File);
      onFilesAdd?.(added);
      for (const item of accepted) send(item.id, item.file as File);
    };

    const remove = (item: FileUploadItem): void => {
      running.current.get(item.id)?.abort();
      running.current.delete(item.id);
      /* The button that was pressed goes with the row, so the focus moves to a neighbour. */
      const rows = [...(listRef.current?.children ?? [])];
      const index = items.findIndex((other) => other.id === item.id);
      const next = rows[index + 1] ?? rows[index - 1];
      (next?.querySelector<HTMLElement>("[data-remove]") ?? inputRef.current)?.focus();
      setItems((list) => list.filter((other) => other.id !== item.id));
      setRejections([]);
      onRemove?.(item);
    };

    const retry = (item: FileUploadItem): void => {
      if (item.file === undefined) return;
      patch(item.id, { status: "uploading", error: undefined, progress: undefined });
      send(item.id, item.file);
    };

    /*
     * A form submits what the input holds, so the input is kept the same as the list. Every attempt to
     * add sets `rejections`, and each one empties the input, so that is when it has to be filled again.
     */
    useEffect(() => {
      const input = inputRef.current;
      if (name === undefined || input === null || typeof DataTransfer === "undefined") return;
      const transfer = new DataTransfer();
      for (const item of items) if (item.file !== undefined) transfer.items.add(item.file);
      input.files = transfer.files;
    }, [items, name, rejections]);

    const hasFiles = (event: DragEvent): boolean => [...event.dataTransfer.types].includes("Files");
    const depth = useRef(0);

    const problems = rejections.map((rejection) => rejection.message);
    const invalid = invalidProp || problems.length > 0;
    const hasLabel = isRenderable(label);
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;
    const describedBy = [
      rest["aria-describedby"],
      isRenderable(hint) ? `${id}-hint` : undefined,
      helperId,
      problems.length > 0 ? `${id}-problems` : undefined,
    ]
      .filter((part) => part !== undefined)
      .join(" ");
    const button = variant === "button";
    const promptText =
      prompt ??
      t(
        button
          ? many
            ? "fileUpload.button"
            : "fileUpload.buttonOne"
          : many
            ? "fileUpload.prompt"
            : "fileUpload.promptOne"
      );

    const meta = (item: FileUploadItem): ReactNode => {
      if (item.status === "error") return item.error ?? t("fileUpload.failed");
      const state = [
        item.status === "uploading" && item.progress !== undefined
          ? `${Math.round(item.progress)}%`
          : "",
        item.status === "done" ? t("fileUpload.done") : "",
      ];
      const status = state.filter((part) => part !== "").join(" · ");
      if (item.size === undefined) return status;
      /* `bdi` keeps "1.8 MB" in that order in a right-to-left page. */
      return (
        <>
          <bdi>{formatSize(item.size, locale)}</bdi>
          {status === "" ? null : ` · ${status}`}
        </>
      );
    };

    return (
      <div
        {...partProps("root", "uir-file-upload", classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-variant={variant}
        data-size={size}
        data-tone={tone}
        data-dragging={dragging ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        /* Not from the `FormField` around it, which shows its own. */
        data-status={invalid ? undefined : statusProp}
        data-disabled={disabled ? "" : undefined}
        onDragEnter={(event) => {
          if (!hasFiles(event) || disabled) return;
          event.preventDefault();
          /* Enter and leave also fire for the elements inside, so they are counted. */
          depth.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => {
          if (!hasFiles(event)) return;
          /* Taken while disabled as well. The browser would otherwise leave the page to open the file. */
          event.preventDefault();
          if (disabled) event.dataTransfer.dropEffect = "none";
        }}
        onDragLeave={() => {
          depth.current = Math.max(0, depth.current - 1);
          if (depth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          depth.current = 0;
          setDragging(false);
          if (!hasFiles(event)) return;
          event.preventDefault();
          add([...event.dataTransfer.files]);
        }}
        onPaste={(event) => {
          if (event.clipboardData.files.length > 0) add([...event.clipboardData.files]);
        }}
      >
        {hasLabel ? (
          <label
            {...partProps("label", "uir-file-upload__label", classNames, slotProps)}
            id={`${id}-label`}
            htmlFor={id}
          >
            {label}
            {required ? (
              <>
                <span aria-hidden="true" className="uir-file-upload__required">
                  {" *"}
                </span>
                <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
              </>
            ) : null}
          </label>
        ) : null}
        <div {...partProps("dropzone", "uir-file-upload__dropzone", classNames, slotProps)}>
          {/* The real input lies over the area, unseen: clicks, keys and drops are the browser's own. */}
          <input
            aria-labelledby={hasLabel ? `${id}-label ${id}-prompt` : `${id}-prompt`}
            {...(directory ? { webkitdirectory: "" } : {})}
            {...slotProps?.input}
            {...rest}
            ref={composeRefs(inputRef, ref)}
            id={id}
            name={name}
            className={cx("uir-file-upload__input", classNames?.input, slotProps?.input?.className)}
            type="file"
            accept={accept}
            multiple={many}
            required={required && items.length === 0}
            disabled={disabled}
            aria-describedby={describedBy === "" ? undefined : describedBy}
            aria-invalid={invalid ? true : rest["aria-invalid"]}
            onChange={(event) => {
              const files = [...(event.target.files ?? [])];
              /* Emptied, so that choosing the same file again is still a change. */
              event.target.value = "";
              add(files);
            }}
          />
          {icon === false ? null : (
            <span
              {...partProps("icon", "uir-file-upload__icon", classNames, slotProps)}
              aria-hidden="true"
            >
              {icon ?? glyph("upload")}
            </span>
          )}
          <span
            {...partProps(
              button ? "button" : "prompt",
              button ? "uir-file-upload__button" : "uir-file-upload__prompt",
              classNames,
              slotProps
            )}
            id={`${id}-prompt`}
          >
            {dragging && !button ? t("fileUpload.dropNow") : promptText}
          </span>
          {isRenderable(hint) && !button ? (
            <span
              {...partProps("hint", "uir-file-upload__hint", classNames, slotProps)}
              id={`${id}-hint`}
            >
              {hint}
            </span>
          ) : null}
        </div>
        {isRenderable(hint) && button ? (
          <div
            {...partProps("hint", "uir-file-upload__hint", classNames, slotProps)}
            id={`${id}-hint`}
          >
            {hint}
          </div>
        ) : null}
        <div className="uir-file-upload__problems" id={`${id}-problems`} role="alert">
          {problems.map((problem, index) => (
            <div key={index}>{problem}</div>
          ))}
        </div>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-file-upload__helper", classNames, slotProps)}
            id={helperId}
          >
            {helper}
          </div>
        ) : null}
        {showList && items.length > 0 ? (
          <ul
            {...partProps("list", "uir-file-upload__list", classNames, slotProps)}
            ref={listRef}
            aria-label={t("fileUpload.list")}
            data-layout={layout}
          >
            {items.map((item) => {
              const status = item.status ?? "ready";
              const picture =
                previews &&
                (item.thumbnail !== undefined || (item.type ?? "").startsWith("image/"));
              const metaText = meta(item);
              return (
                <li
                  {...partProps("item", "uir-file-upload__item", classNames, slotProps)}
                  key={item.id}
                  data-status={status}
                >
                  <span
                    {...partProps("preview", "uir-file-upload__preview", classNames, slotProps)}
                    aria-hidden="true"
                  >
                    {picture ? (
                      <Preview file={item.file} src={item.thumbnail} />
                    ) : status === "done" || status === "error" ? (
                      statusGlyph(status === "done" ? "success" : "danger", "")
                    ) : (
                      glyph("file")
                    )}
                  </span>
                  <span className="uir-file-upload__copy">
                    <span
                      {...partProps("name", "uir-file-upload__name", classNames, slotProps)}
                      title={item.name}
                    >
                      {item.url === undefined ? (
                        item.name
                      ) : (
                        <a href={item.url} target="_blank" rel="noreferrer">
                          {item.name}
                        </a>
                      )}
                    </span>
                    {isRenderable(metaText) ? (
                      <span
                        {...partProps("meta", "uir-file-upload__meta", classNames, slotProps)}
                        role={status === "error" ? "alert" : undefined}
                      >
                        {metaText}
                      </span>
                    ) : null}
                    {status === "uploading" ? (
                      <Loader
                        size="sm"
                        tone={tone}
                        value={item.progress}
                        label={t("fileUpload.uploading", { name: item.name })}
                        className={cx("uir-file-upload__progress", classNames?.progress)}
                      />
                    ) : null}
                  </span>
                  {itemActions?.(item)}
                  {status === "error" && item.file !== undefined && upload !== undefined ? (
                    <button
                      {...partProps("action", "uir-file-upload__action", classNames, slotProps)}
                      type="button"
                      disabled={disabled}
                      aria-label={t("fileUpload.retry", { name: item.name })}
                      onClick={() => retry(item)}
                    >
                      {glyph("retry")}
                    </button>
                  ) : null}
                  <button
                    {...partProps("action", "uir-file-upload__action", classNames, slotProps)}
                    type="button"
                    data-remove=""
                    disabled={disabled}
                    aria-label={t(
                      status === "uploading" ? "fileUpload.cancel" : "fileUpload.remove",
                      { name: item.name }
                    )}
                    onClick={() => remove(item)}
                  >
                    {glyph("close")}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  }
);
