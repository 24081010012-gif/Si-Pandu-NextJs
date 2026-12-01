declare module 'bootstrap' {
  export class Modal {
    constructor(element: HTMLElement | Element, options?: Record<string, unknown>);
    show(): void;
    hide(): void;
    toggle(): void;
    dispose(): void;
    static getInstance(element: HTMLElement | Element): Modal | null;
    static getOrCreateInstance(element: HTMLElement | Element, options?: Record<string, unknown>): Modal;
  }
}
