import { describe, expect, it } from "vitest";
import { noteDraftStatus } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("noteDraftStatus", () => {
  it("cannot save an empty draft when there is no Note yet", () => {
    expect(noteDraftStatus("", null)).toEqual({
      length: 0,
      max: MAX_NOTE_LENGTH,
      tooLong: false,
      empty: true,
      unsaved: false,
      canSave: false,
    });
  });

  it("treats a whitespace-only draft as empty", () => {
    const status = noteDraftStatus("   \n ", null);
    expect(status.empty).toBe(true);
    expect(status.length).toBe(0);
    expect(status.canSave).toBe(false);
  });

  it("can save a new draft", () => {
    const status = noteDraftStatus("Result types beat throwing", null);
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(true);
    expect(status.length).toBe(26);
  });

  it("has nothing to save when the draft matches the saved Note", () => {
    const status = noteDraftStatus("same", "same");
    expect(status.unsaved).toBe(false);
    expect(status.canSave).toBe(false);
  });

  it("ignores surrounding whitespace when comparing with the saved Note", () => {
    expect(noteDraftStatus("  same \n", "same").unsaved).toBe(false);
  });

  it("can save an edit to the saved Note", () => {
    const status = noteDraftStatus("changed", "same");
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(true);
  });

  it("accepts a draft exactly at the limit", () => {
    const status = noteDraftStatus("a".repeat(MAX_NOTE_LENGTH), null);
    expect(status.tooLong).toBe(false);
    expect(status.canSave).toBe(true);
  });

  it("refuses a draft one character over the limit", () => {
    const status = noteDraftStatus("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(status.tooLong).toBe(true);
    expect(status.canSave).toBe(false);
  });

  it("marks clearing a saved Note as unsaved but not savable", () => {
    const status = noteDraftStatus("", "something");
    expect(status.unsaved).toBe(true);
    expect(status.empty).toBe(true);
    expect(status.canSave).toBe(false);
  });
});
