# Wizard

A task in steps, with the content of one step, a check before the next, and the buttons to move.

A secondary component, built on `Alert`, `Button`, `Stepper` and `Text`.

```tsx
<Wizard
  label="Create a workspace"
  steps={[
    {
      id: "name",
      label: "Name",
      content: <NameFields />,
      validate: () => name !== "" || "Give it a name",
    },
    { id: "review", label: "Review", content: <Summary /> },
  ]}
  onComplete={create}
/>
```

## Usage

- `validate` runs before the wizard goes on. Return `false` to stay, a text to stay and show it, or a promise for either.
- `onComplete` runs after the last step. While its promise is pending the buttons wait, and a rejection shows `errorText`.
- Steps that were visited stay in the page, hidden, so what was typed is kept and a form can read it.
- `optional` adds "Skip". `disabled` leaves a step out.
- `navigation="free"` lets people press any step. Going forward is still checked.
- `orientation="vertical"` puts the steps beside the content when there is room.
- `footerStart` holds a button such as "Save as draft".
- To only show where people are, use `Stepper`.

## Props

| Prop            | Type                                           | Default        | Notes                                                                                                                                             |
| --------------- | ---------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `steps`         | `readonly WizardStep[]`                        | —              | The steps, in order.                                                                                                                              |
| `label`         | `string`                                       | —              | What the wizard is for: "Create a workspace". Its accessible name.                                                                                |
| `active`        | `number`                                       | —              | Index of the current step, when you control it.                                                                                                   |
| `defaultActive` | `number`                                       | `0`            | Index of the step it starts on.                                                                                                                   |
| `onStepChange`  | `((index: number) => void)`                    | —              | Called with the index of the new step.                                                                                                            |
| `onComplete`    | `(() => void \| Promise<unknown>)`             | —              | Called after the last step. If it returns a promise, the button waits for it, and a rejection is shown.                                           |
| `onCancel`      | `(() => void)`                                 | —              | Adds a "Cancel" button, and is called by it.                                                                                                      |
| `completeLabel` | `ReactNode`                                    | `"Finish"`     | Text of the last button.                                                                                                                          |
| `navigation`    | `"linear" \| "free"`                           | `"linear"`     | `linear` goes forward with the button only. `free` also lets people press any step. The current step is still checked before they move forward. * |
| `orientation`   | `"horizontal" \| "vertical"`                   | `"horizontal"` | `vertical` puts the steps beside the content when there is room.                                                                                  |
| `tone`          | `Tone`                                         | `"primary"`    | Colour of the button that goes on.                                                                                                                |
| `hideHeading`   | `boolean`                                      | `false`        | Hides the name and description above the content.                                                                                                 |
| `loading`       | `boolean`                                      | `false`        | Shows the buttons as busy and stops all moves, for work of your own.                                                                              |
| `error`         | `ReactNode`                                    | —              | Shown above the buttons, for an error that comes from outside.                                                                                    |
| `errorText`     | `ReactNode \| ((error: unknown) => ReactNode)` | —              | Text shown when a check or `onComplete` fails without a message of its own.                                                                       |
| `footerStart`   | `ReactNode`                                    | —              | At the start of the row of buttons, such as "Save as draft".                                                                                      |
| `titleAs`       | `ElementType`                                  | `"h2"`         | Element of the name above the content.                                                                                                            |
| `messages`      | `Messages`                                     | —              | Replaces the built-in strings, for translation.                                                                                                   |

`className`, `style`, `ref` and native attributes reach the form. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- An answer that arrives after the step has changed is ignored.
- It is a `form`, so it cannot be inside another one.

## CSS contract

```
.uir-wizard               data-orientation
.uir-wizard__layout
.uir-wizard__steps
.uir-wizard__body
.uir-wizard__panel
.uir-wizard__heading
.uir-wizard__title
.uir-wizard__description
.uir-wizard__content
.uir-wizard__error
.uir-wizard__footer
.uir-wizard__actions
```

Variables (read, never declared): `--uir-wizard-border`, `--uir-wizard-gap`, `--uir-wizard-steps-width`, `--uir-wizard-title-size`.

## Keyboard

- `Enter` in a field goes to the next step, as it submits a form.
- With `navigation="free"`, the steps are buttons in the tab order.

## Accessibility

- The focus moves to the name of the new step, so a screen reader reads where it is.
- The error is an alert above the buttons, and is read out at once.
- The root is a `form` named by `label`.
