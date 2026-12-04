/// <reference types="vite/client" />

declare const __BUILD_DATE__: string;

declare module '*.md' {
  export const frontmatter: Record<string, unknown>;
  export const html: string;
}
declare module '*.yaml' {
  const data: unknown;
  export default data;
}
