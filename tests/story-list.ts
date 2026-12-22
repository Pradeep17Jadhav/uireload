/// <reference types="vite/client" />

import { createElement, type ComponentType, type ReactElement, type ReactNode } from "react";

/**
 * Every story as an element, without Storybook.
 *
 * A component cannot be added without stories, so a check that walks this list covers a new one with
 * nothing to register.
 */

interface StoryParts {
  args?: Record<string, unknown>;
  render?: (args: Record<string, unknown>, context: Record<string, unknown>) => ReactNode;
}

interface StoryModule {
  default: StoryParts & { component?: ComponentType<Record<string, unknown>> };
  [name: string]: unknown;
}

export interface ListedStory {
  /** The component's folder. */
  component: string;
  /** The story's export name. */
  name: string;
  element: () => ReactElement;
}

const modules = import.meta.glob<StoryModule>("../src/components/*/*.stories.tsx", { eager: true });

export const STORIES: ListedStory[] = Object.entries(modules).flatMap(([path, module]) => {
  const component = path.split("/").at(-2) ?? path;
  const { default: meta, ...stories } = module;

  return Object.entries(stories).map(([name, value]) => {
    const story = value as StoryParts;
    const args = { ...meta.args, ...story.args };
    const draw = story.render ?? meta.render;

    // A component of its own, so a story that uses hooks has somewhere to keep them.
    const Story = () =>
      draw === undefined
        ? createElement(meta.component as ComponentType<Record<string, unknown>>, args)
        : draw(args, { args, globals: {}, parameters: {} });

    return { component, name, element: () => createElement(Story) };
  });
});
