import { describe, it, expect } from "vitest";
import { normalizeUsername, validateUsername, validateZweet, ZWEET_MAX } from "./validation";

describe("validateUsername", () => {
  it("accepts a valid username", () => {
    expect(validateUsername("alice_99")).toBeNull();
  });
  it("rejects too short", () => {
    expect(validateUsername("ab")).not.toBeNull();
  });
  it("rejects too long", () => {
    expect(validateUsername("a".repeat(21))).not.toBeNull();
  });
  it("rejects bad chars", () => {
    expect(validateUsername("Alice!")).not.toBeNull();
  });
});

describe("normalizeUsername", () => {
  it("lowercases and trims", () => {
    expect(normalizeUsername("  Alice  ")).toBe("alice");
  });
});

describe("validateZweet", () => {
  it("accepts normal content", () => {
    expect(validateZweet("hello world")).toBeNull();
  });
  it("rejects empty / whitespace", () => {
    expect(validateZweet("   ")).not.toBeNull();
  });
  it("rejects over max length", () => {
    expect(validateZweet("a".repeat(ZWEET_MAX + 1))).not.toBeNull();
  });
  it("accepts exactly max length", () => {
    expect(validateZweet("a".repeat(ZWEET_MAX))).toBeNull();
  });
});
