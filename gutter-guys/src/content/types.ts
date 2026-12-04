/** Building blocks shared by long-form content (services, guides, privacy). */

export type Block =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption: string; head: string[]; rows: string[][] };

export type ContentSection = {
  /** Question-style where it fits: people (and AI assistants) search in questions. */
  heading: string;
  blocks: Block[];
  /** Anchor for links like /terms#booking. */
  id?: string;
};

export const p = (text: string): Block => ({ type: "p", text });
export const ul = (...items: string[]): Block => ({ type: "ul", items });
export const ol = (...items: string[]): Block => ({ type: "ol", items });
export const table = (
  caption: string,
  head: string[],
  rows: string[][],
): Block => ({ type: "table", caption, head, rows });
