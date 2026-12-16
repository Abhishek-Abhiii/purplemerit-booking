import { describe, expect, it } from "vitest";
import {
  findUserByIdentifier,
  getOrCreateBookingsForUser,
  resolveNextStep,
} from "@/lib/store";
import { CreatorUser } from "@/types/auth";

describe("store & onboarding branching", () => {
  it("finds seeded existing creator by email or phone", () => {
    const byEmail = findUserByIdentifier("KARINADANG.DESIGN@GMAIL.COM", "email");
    expect(byEmail).toBeDefined();
    expect(byEmail?.username).toBe("aanya");

    const byPhone = findUserByIdentifier("+91 98765 43210", "phone");
    expect(byPhone?.id).toBe(byEmail?.id);
  });

  it("skips profile and website steps for already-registered creators", () => {
    const existing: CreatorUser = {
      id: "creator-1",
      firstName: "Aanya",
      lastName: "Kapoor",
      username: "aanya",
      bio: "Coach",
      profileCompleted: true,
      websiteCustomized: true,
      websiteTheme: { color: "purple", font: "Geist" },
    };
    expect(resolveNextStep(existing)).toBe("dashboard");
  });

  it("routes incomplete creators to profile then website", () => {
    const incompleteProfile: CreatorUser = {
      id: "creator-2",
      firstName: "",
      lastName: "",
      username: "",
      bio: "",
      profileCompleted: false,
      websiteCustomized: false,
      websiteTheme: { color: "purple", font: "Geist" },
    };
    expect(resolveNextStep(incompleteProfile)).toBe("profile");
    expect(
      resolveNextStep({ ...incompleteProfile, profileCompleted: true })
    ).toBe("website");
  });

  it("initializes first-time setup state for new creators", () => {
    const state = getOrCreateBookingsForUser(`new-user-${Date.now()}`, true);
    expect(state.isFirstTimeSetup).toBe(true);
    expect(state.setupCompletedSteps).toBe(0);
    expect(state.requests.length).toBeGreaterThan(0);
  });
});

