import { describe, expect, it, vi, afterEach } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { createElement, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ApiBillingSetup, PrepaidCreditSetup } from "../src/renderer/api-billing-setup";
import type { Request } from "../src/shared/ipc";

vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useRef: vi.fn(actual.useRef), useState: vi.fn(() => [false, vi.fn()]) };
});
afterEach(() => vi.restoreAllMocks());

describe("one-time API billing setup", () => {
  it.each(["openai", "anthropic"] as const)("shows a masked %s Admin key field without Terminal instructions", provider => {
    const html = renderToStaticMarkup(createElement(ApiBillingSetup, { provider, disabled: false, action: async () => {} }));
    expect(html).toContain('type="password"'); expect(html).toContain('autoComplete="off"');
    expect(html).toContain('maxLength="8192"'); expect(html).toContain("Fetch billing");
    expect(html).toContain(provider === "openai" ? "Organization settings → Admin keys" : "Settings → Admin keys");
    expect(html).not.toMatch(/<pre|<code|ELECTRON_RUN_AS_NODE|OPENAI_ADMIN_KEY|ANTHROPIC_ADMIN_KEY/);
  });

  it.each([false, true])("clears the field before fetching and releases duplicate-submit protection after success/failure (%s)", async fails => {
    const field = { value: "  synthetic-admin  " }, input = { current: field }, pending = { current: false };
    vi.mocked(useRef).mockReturnValueOnce(input).mockReturnValueOnce(pending).mockReturnValueOnce({ current: null });
    let finish!: () => void;
    const action = vi.fn(() => new Promise<void>((resolve, reject) => { finish = () => fails ? reject(new Error("Synthetic failure")) : resolve(); }));
    const form = ApiBillingSetup({ provider: "openai", disabled: false, action });
    const event = { preventDefault: vi.fn() };
    const submission = form.props.onSubmit(event);
    expect(field.value).toBe("");
    expect(action).toHaveBeenCalledExactlyOnceWith({ action: "apiBillingFetch", provider: "openai", adminKey: "synthetic-admin" });
    field.value = "second-synthetic";
    await form.props.onSubmit(event); expect(action).toHaveBeenCalledTimes(1);
    finish();
    if (fails) await expect(submission).rejects.toThrow("Synthetic failure"); else await submission;
    expect(pending.current).toBe(false);
  });

  it("saves by default (box starts checked) and keeps the field cleared", async () => {
    const field = { value: "synthetic-admin" };
    vi.mocked(useRef).mockReturnValueOnce({ current: field }).mockReturnValueOnce({ current: false }).mockReturnValueOnce({ current: { checked: true } });
    const action = vi.fn(async () => {});
    const form = ApiBillingSetup({ provider: "anthropic", disabled: false, action });
    await form.props.onSubmit({ preventDefault: vi.fn() });
    expect(field.value).toBe("");
    expect(action).toHaveBeenCalledExactlyOnceWith({ action: "apiBillingFetch", provider: "anthropic", adminKey: "synthetic-admin", remember: true });
    const html = renderToStaticMarkup(createElement(ApiBillingSetup, { provider: "anthropic", disabled: false, action }));
    expect(html).toContain("Save key in macOS Keychain");
    expect(html).toContain('checked=""');
  });

  it("blocks access in demo profiles", async () => {
    vi.mocked(useRef).mockReturnValueOnce({ current: { value: "synthetic-admin" } }).mockReturnValueOnce({ current: false }).mockReturnValueOnce({ current: null });
    const action = vi.fn(async () => {}), props = { provider: "anthropic" as const, disabled: true, action };
    const form = ApiBillingSetup(props);
    await form.props.onSubmit({ preventDefault: vi.fn() }); expect(action).not.toHaveBeenCalled();
    const html = renderToStaticMarkup(createElement(ApiBillingSetup, props));
    expect(html.match(/disabled=""/g)).toHaveLength(4);
  });

  it("omits the macOS saved-key action on Windows", () => {
    vi.mocked(useRef).mockReturnValueOnce({ current: null }).mockReturnValueOnce({ current: false }).mockReturnValueOnce({ current: null });
    expect(ApiBillingSetup({ provider: "openai", disabled: false, action: vi.fn(), savedKey: false }).props.children[0]).toBe(false);
  });
  it("uses the saved-key action when the field is empty", async () => {
    const field = { value: "  " }, pending = { current: false };
    vi.mocked(useRef).mockReturnValueOnce({ current: field }).mockReturnValueOnce(pending).mockReturnValueOnce({ current: { checked: true } });
    const action = vi.fn(async () => {}), form = ApiBillingSetup({ provider: "openai", disabled: false, action });
    const button = form.props.children[0].props.children[0];
    await button.props.onClick();
    expect(field.value).toBe(""); expect(pending.current).toBe(false);
    expect(action).toHaveBeenCalledExactlyOnceWith({ action: "apiBillingFetchSaved", provider: "openai" });
  });
  it("does not discard a pasted key when Use saved key is clicked", async () => {
    const field = { value: "synthetic-pasted" }, pending = { current: false };
    vi.mocked(useRef).mockReturnValueOnce({ current: field }).mockReturnValueOnce(pending).mockReturnValueOnce({ current: { checked: true } });
    const action = vi.fn(async () => {}), form = ApiBillingSetup({ provider: "anthropic", disabled: false, action });
    await form.props.children[0].props.children[0].props.onClick();
    expect(field.value).toBe("");
    expect(action).toHaveBeenCalledExactlyOnceWith({ action: "apiBillingFetch", provider: "anthropic", adminKey: "synthetic-pasted", remember: true });
  });

  it("retains the advanced environment helper as an optional setup path", () => {
    const guide = readFileSync(new URL("../docs/API_USAGE_BETA.md", import.meta.url), "utf8");
    const helper = readFileSync(new URL("../src/main/api-usage-helper.ts", import.meta.url), "utf8");
    expect(guide).toContain("Settings → API connections");
    expect(guide).toContain("Fetch billing"); expect(guide).toContain("not saved");
    expect(guide).toContain("api-usage-helper.cjs openai"); expect(guide).toContain("api-usage-helper.cjs anthropic");
    expect(helper).toContain("delete env[name]");
  });
});

describe.each([
  ["openai", "openAIPrepaidCreditUSD", "openAIPrepaidSince", "openAIPrepaidMonthly"],
  ["anthropic", "anthropicPrepaidCreditUSD", "anthropicPrepaidSince", "anthropicPrepaidMonthly"],
] as const)("%s prepaid credit form", (provider, amountKey, sinceKey, monthlyKey) => {
  const mount = (values: Record<string, number | string | boolean>, amount: string, since: string, results: (boolean | void)[] = [], monthly = false) => {
    const amountField = { value: amount }, sinceField = { value: since }, monthlyField = { checked: monthly };
    vi.mocked(useRef).mockReturnValueOnce({ current: amountField }).mockReturnValueOnce({ current: sinceField }).mockReturnValueOnce({ current: monthlyField });
    const action = vi.fn(async (_request: Request) => results.length ? results.shift() : true);
    return { action, amountField, sinceField, monthlyField, form: PrepaidCreditSetup({ provider, values, disabled: false, action }) };
  };
  it.each([false, true])("disables the estimate before writing the date and renewal (%s), then writes the amount", async monthly => {
    const { action, form } = mount({}, "25.5", "2026-10-05", [], monthly);
    await form.props.onSubmit({ preventDefault: vi.fn() });
    expect(action.mock.calls.map(c => c[0])).toEqual([
      { action: "setPreference", key: amountKey, value: 0 }, { action: "setPreference", key: sinceKey, value: "2026-10-05" }, { action: "setPreference", key: monthlyKey, value: monthly }, { action: "setPreference", key: amountKey, value: 25.5 }]);
  });
  it("offers a monthly renewal option labelled for the provider", () => {
    const html = renderToStaticMarkup(createElement(PrepaidCreditSetup, { provider, values: { [monthlyKey]: true }, disabled: false, action: vi.fn() }));
    expect(html).toContain("Renews monthly"); expect(html).toContain('checked=""');
    expect(html).toContain(`${provider === "openai" ? "OpenAI" : "Anthropic"} API prepaid credit in USD`);
    expect(html).toContain(provider === "anthropic" ? "Anthropic reports no balance" : "If OpenAI reports no balance");
  });
  it("hides setup help once a credit is saved or a snapshot exists", () => {
    const saved = renderToStaticMarkup(createElement(PrepaidCreditSetup, { provider, values: { [amountKey]: 25, [sinceKey]: "2026-10-05" }, disabled: false, action: vi.fn() }));
    expect(saved).not.toContain("reports no balance"); expect(saved).toContain("Clear");
    const setup = (help: boolean) => renderToStaticMarkup(createElement(ApiBillingSetup, { provider, disabled: false, action: vi.fn(), help }));
    expect(setup(true)).toContain("Get one in"); expect(setup(false)).not.toContain("Get one in");
  });
  it("stops at the first failed write so the amount never pairs with a stale date", async () => {
    const { action, form } = mount({ [amountKey]: 10, [sinceKey]: "2026-09-01" }, "25", "2026-10-05", [true, false]);
    await form.props.onSubmit({ preventDefault: vi.fn() });
    expect(action).toHaveBeenCalledTimes(2);
    expect(action.mock.calls.at(-1)?.[0]).toEqual({ action: "setPreference", key: sinceKey, value: "2026-10-05" });
  });
  it("rejects invalid input without writing", async () => {
    for (const [amount, since] of [["0", "2026-10-05"], ["abc", "2026-10-05"], ["5", ""], ["5", "2026-02-30"]]) {
      const { action, form } = mount({}, amount, since);
      await form.props.onSubmit({ preventDefault: vi.fn() }); expect(action).not.toHaveBeenCalled();
    }
  });
  it("clears inputs only after all clear writes succeed", async () => {
    for (const results of [[true, true, true], [true, true, false]]) {
      const { action, form, amountField, sinceField, monthlyField } = mount({ [amountKey]: 10, [sinceKey]: "2026-09-01", [monthlyKey]: true }, "10", "2026-09-01", [...results], true);
      const clear = form.props.children.at(-1);
      await clear.props.onClick();
      expect(action.mock.calls.map(c => c[0])).toEqual([{ action: "setPreference", key: amountKey, value: 0 }, { action: "setPreference", key: sinceKey, value: "" }, { action: "setPreference", key: monthlyKey, value: false }]);
      expect(amountField.value === "" && sinceField.value === "" && !monthlyField.checked).toBe(results[2]);
    }
  });
});
