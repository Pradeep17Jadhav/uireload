/** jsdom has no types of its own. This is the one part that the tests use. */
declare module "jsdom" {
  export const JSDOM: { fragment(html: string): DocumentFragment };
}
