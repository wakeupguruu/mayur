export {};

declare global {
  interface Window {
    /** public/assets/mj-back.js: Back closes what is open on top of the page. */
    MJBack?: { open: (close: () => void, options?: { url?: string; under?: string }) => () => void };
  }
}
