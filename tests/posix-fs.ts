import { chmodSync, symlinkSync } from "node:fs";

/*
 * Fixtures for file-trust tests that need symbolic links or POSIX file modes.
 * Windows needs Developer Mode or admin rights to create a symbolic link and keeps only a read-only bit for modes,
 * so tests that use these run off Windows: test:windows excludes their files, or the cases skip on win32.
 */
export function posixSymlink(target: string, path: string) {
  if (process.platform === "win32") throw new Error("POSIX-only fixture: symbolic links need Developer Mode or admin rights on Windows");
  symlinkSync(target, path);
}
export function posixChmod(path: string, mode: number) {
  if (process.platform === "win32") throw new Error("POSIX-only fixture: Windows keeps no POSIX file modes");
  chmodSync(path, mode);
}
