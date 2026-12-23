/** QRCode: a text as a code that a phone can scan. */

import { forwardRef, useMemo, useRef, type CSSProperties } from "react";
import { glyph, isRenderable, partProps, useDefaultProps, useTranslator } from "../../internal";
import { Button } from "../button";
import { Spinner } from "../spinner";
import { drawCells, drawCorners } from "./draw";
import { encode } from "./encode";
import type { QRCodeErrorLevel, QRCodeProps } from "./qr-code.types";

/** Pixels of the saved picture. Enough for a poster. */
const SAVED_SIZE = 1024;

function save(address: string, name: string): void {
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
}

/**
 * A code that a phone scans to open a link, pay or join a network.
 *
 * **Use when** people go on with something on their phone, or take it from a screen or from paper.
 *
 * **Use instead:** `Link` or `CopyButton` for someone who is already on the device they need it on. Give
 * one of them beside the code too, for people who cannot scan.
 *
 * **Note:** keep `color` much darker than `background`. The longer the text, the smaller the squares, so
 * use a short link.
 *
 * @example
 * ```tsx
 * import { QRCode } from "uireload/components/qr-code";
 *
 * <QRCode
 *   value="https://example.com/menu"
 *   label="Link to the menu"
 *   caption="Scan to see the menu"
 *   shape="rounded"
 * />;
 * ```
 */
export const QRCode = forwardRef<HTMLDivElement, QRCodeProps>(function QRCode(inProps, ref) {
  const {
    value,
    size = "md",
    errorLevel = "M",
    shape = "square",
    cornerShape = shape,
    color = "#000000",
    cornerColor = color,
    background = "#ffffff",
    margin = 4,
    logo,
    logoSize = 0.22,
    status = "active",
    onRefresh,
    statusContent,
    caption,
    download,
    downloadName = "qr-code",
    label,
    bordered = true,
    messages,
    classNames,
    slotProps,
    className,
    style,
    ...rest
  } = useDefaultProps("QRCode", inProps);
  const t = useTranslator(messages);
  const svg = useRef<SVGSVGElement | null>(null);

  const hasLogo = isRenderable(logo);
  /* A logo hides squares, so the code has to bear losing them. */
  const level: QRCodeErrorLevel = hasLogo ? "H" : errorLevel;
  const cells = useMemo(() => encode(value, level), [level, value]);
  const share = hasLogo ? Math.min(0.3, Math.max(0, logoSize)) : 0;
  const count = cells?.length ?? 0;
  const drawn = useMemo(() => {
    if (cells === null) return null;
    /* One square of room around the logo. */
    const hole = share === 0 ? 0 : Math.ceil(cells.length * share) + 1;
    return {
      cells: drawCells(cells, { shape, hole }),
      corners: drawCorners(cells.length, cornerShape),
    };
  }, [cells, cornerShape, shape, share]);

  const whole = count + margin * 2;
  const isActive = status === "active";
  const name = label ?? t("qrCode.label");

  const handleDownload = (): void => {
    if (svg.current === null) return;
    const copy = svg.current.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("width", String(SAVED_SIZE));
    copy.setAttribute("height", String(SAVED_SIZE));
    const text = new XMLSerializer().serializeToString(copy);
    const address = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
    if (download === "svg") {
      save(address, `${downloadName}.svg`);
      return;
    }
    const picture = new Image();
    picture.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = SAVED_SIZE;
      canvas.height = SAVED_SIZE;
      canvas.getContext("2d")?.drawImage(picture, 0, 0, SAVED_SIZE, SAVED_SIZE);
      save(canvas.toDataURL("image/png"), `${downloadName}.png`);
    };
    picture.src = address;
  };

  return (
    <div
      {...rest}
      {...partProps("root", "uir-qr-code", classNames, slotProps, className)}
      ref={ref}
      style={{
        ...slotProps?.root?.style,
        ...(typeof size === "number"
          ? ({ "--uir-qr-code-size": `${size}px` } as CSSProperties)
          : {}),
        ...style,
      }}
      data-size={typeof size === "number" ? undefined : size}
      data-status={status}
      data-bordered={bordered ? "" : undefined}
    >
      <div
        {...partProps("frame", "uir-qr-code__frame", classNames, slotProps)}
        style={{ ...slotProps?.frame?.style, background }}
      >
        {drawn === null ? (
          <div className="uir-qr-code__problem" role="alert">
            {t("qrCode.tooLong")}
          </div>
        ) : (
          <svg
            {...partProps("code", "uir-qr-code__code", classNames, slotProps)}
            ref={svg}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`${-margin} ${-margin} ${whole} ${whole}`}
            role="img"
            aria-label={name}
            shapeRendering={shape === "square" ? "crispEdges" : undefined}
          >
            <rect x={-margin} y={-margin} width={whole} height={whole} fill={background} />
            <path d={drawn.cells} fill={color} />
            <path d={drawn.corners} fill={cornerColor} shapeRendering="geometricPrecision" />
          </svg>
        )}
        {hasLogo && drawn !== null ? (
          <span
            {...partProps("logo", "uir-qr-code__logo", classNames, slotProps)}
            style={{
              ...slotProps?.logo?.style,
              inlineSize: `${((count * share) / whole) * 100}%`,
            }}
          >
            {typeof logo === "string" ? <img src={logo} alt="" /> : logo}
          </span>
        ) : null}
        {isActive ? null : (
          <div {...partProps("cover", "uir-qr-code__cover", classNames, slotProps)} role="status">
            {statusContent ??
              (status === "loading" ? (
                <Spinner size="md" tone="primary" label={t("common.loading")} />
              ) : (
                <>
                  {status === "scanned" ? (
                    <span className="uir-qr-code__scanned">{glyph("check")}</span>
                  ) : null}
                  <span className="uir-qr-code__word">
                    {t(status === "scanned" ? "qrCode.scanned" : "qrCode.expired")}
                  </span>
                  {status === "expired" && onRefresh !== undefined ? (
                    <Button size="sm" startIcon={glyph("retry")} onClick={onRefresh}>
                      {t("qrCode.refresh")}
                    </Button>
                  ) : null}
                </>
              ))}
          </div>
        )}
      </div>
      {isRenderable(caption) ? (
        <div {...partProps("caption", "uir-qr-code__caption", classNames, slotProps)}>
          {caption}
        </div>
      ) : null}
      {download === undefined || drawn === null ? null : (
        <Button
          variant="ghost"
          tone="neutral"
          size="sm"
          disabled={!isActive}
          startIcon={glyph("download")}
          className={
            partProps("download", "uir-qr-code__download", classNames, slotProps).className
          }
          onClick={handleDownload}
        >
          {t("common.download")}
        </Button>
      )}
    </div>
  );
});
