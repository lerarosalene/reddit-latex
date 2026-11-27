declare const unsafeWindow: typeof window;

declare module "*.css" {
  const contents: string;
  export default contents;
}
