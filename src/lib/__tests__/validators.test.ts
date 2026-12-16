import { describe, expect, it } from "vitest";
import {
  formatInr,
  validateEmail,
  validatePasswordStrength,
  validatePhone,
  validateUsername,
} from "@/lib/validators";

describe("validators", () => {
  it("validates email addresses", () => {
    expect(validateEmail("")).toBe("Please enter your email address.");
    expect(validateEmail("aanya.kapoor")).not.toBeNull();
    expect(validateEmail("karinadang.design@gmail.com")).toBeNull();
  });

  it("validates phone numbers", () => {
    expect(validatePhone("")).toBe("Please enter your mobile number.");
    expect(validatePhone("12345")).not.toBeNull();
    expect(validatePhone("+91 98765 43210")).toBeNull();
  });

  it("enforces password strength rules", () => {
    expect(validatePasswordStrength("short")).toBe(
      "Password must be at least 8 characters."
    );
    expect(validatePasswordStrength("onlyletters")).toBe(
      "Use a mix of letters and numbers for a stronger password."
    );
    expect(validatePasswordStrength("Password123!")).toBeNull();
  });

  it("validates creator usernames", () => {
    expect(validateUsername("ab")).not.toBeNull();
    expect(validateUsername("bad user!")).not.toBeNull();
    expect(validateUsername("aanya_kapoor")).toBeNull();
  });

  it("formats INR currency amounts", () => {
    expect(formatInr(1500)).toBe("₹1,500");
    expect(formatInr(24300)).toBe("₹24,300");
  });
});

