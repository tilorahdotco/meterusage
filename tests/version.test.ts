import { afterEach, expect, test } from "vite-plus/test";
import { version } from "../package.json";
import { appVersion, useAppVersion } from "../src/main/version";

afterEach(() => useAppVersion(version));

test("app version starts at package.json and follows the packaged bundle version", () => {
  expect(appVersion()).toBe(version);
  useAppVersion("0.3.0-beta.99");
  expect(appVersion()).toBe("0.3.0-beta.99");
  useAppVersion("");
  expect(appVersion()).toBe("0.3.0-beta.99");
});
