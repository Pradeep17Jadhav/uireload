# Security

## Supported versions

Fixes go into the newest version on npm.

| Version      | Gets fixes                 |
| ------------ | -------------------------- |
| 1.x          | Yes, in the newest release |
| Before 1.0.0 | No, update to 1.x          |

## Report a problem

Do not open a public issue for a security problem. Write to
[uireload@pradeepjadhav.com](mailto:uireload@pradeepjadhav.com) with:

- the version of `uireload` and of React,
- what someone could do with it,
- the smallest example that shows it.

You get an answer when the report has been read. Please keep it private until a version with the fix is on npm. The
changelog then says what was fixed, and names you if you want that.

## What is in scope

The published package: its components, hooks, styles, language packs and the `uireload` command. It has no dependencies
besides React.

`uireload` draws the content that you give it. Text is escaped by React. If your app passes HTML, links or files from other
people, check them first, as you would without this library.
