declare module 'pdf-parse' {
  export class PDFParse {
    constructor(options: { data: Uint8Array; verbosity?: number });
    load(): Promise<void>;
    getText(): Promise<string>;
    getInfo(): Promise<Record<string, unknown>>;
    destroy(): void;
  }
}
