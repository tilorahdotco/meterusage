import { version } from "../../package.json";

let current: string = version;

/** Version for request headers, client info and diagnostics: package.json until Electron reports the packaged bundle version. */
export const appVersion = (): string => current;

/** Packaging can override package.json (`-c.extraMetadata.version`), so Electron startup passes `app.getVersion()` here. */
export const useAppVersion = (value: string): void => { if (value) current = value; };
