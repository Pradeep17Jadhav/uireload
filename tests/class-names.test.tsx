/**
 * `classNames` on inner parts.
 *
 * Every multi-part component takes a `classNames` map keyed by part. Each entry lands next to the
 * stable `uir-<component>__<part>` class, never instead of it, so a consumer can restyle one part
 * without losing the library's own rules for it.
 */

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chip, Loader, Switch, Tile } from "../src";

describe("classNames", () => {
  it("adds a part class next to the stable one", () => {
    const { container } = render(
      <Switch label="Wi-Fi" classNames={{ root: "x-root", track: "x-track", label: "x-label" }} />
    );

    const track = container.querySelector(".uir-switch__track");
    expect(track).toHaveClass("x-track");
    expect(container.querySelector(".uir-switch")).toHaveClass("x-root");
    expect(container.querySelector(".uir-switch__label")).toHaveClass("x-label");
  });

  it("applies across components", () => {
    const { container } = render(
      <>
        <Loader value={40} label="Upload" classNames={{ track: "x-loader-track" }} />
        <Chip classNames={{ label: "x-chip-label" }}>Weekly</Chip>
        <Tile header="Title" classNames={{ header: "x-tile-header", body: "x-tile-body" }}>
          Body
        </Tile>
      </>
    );

    expect(container.querySelector(".uir-loader__track")).toHaveClass("x-loader-track");
    expect(container.querySelector(".uir-chip__label")).toHaveClass("x-chip-label");
    expect(container.querySelector(".uir-tile__header")).toHaveClass("x-tile-header");
    expect(container.querySelector(".uir-tile__body")).toHaveClass("x-tile-body");
  });
});
