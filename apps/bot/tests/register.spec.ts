import { describe, expect, it } from "vite-plus/test";
import { commands } from "../src/commands/index.js";
import { commandPayloads, commandsRoute } from "../src/register.js";

describe("command registration helpers", () => {
  it("serializes command builders to Discord payloads", () => {
    const payloads = commandPayloads(commands);
    expect(payloads.length).toBe(commands.length);
    expect(payloads.map((payload) => payload.name)).toContain("ping");
    expect(payloads[0]?.description).toBeTruthy();
  });

  it("uses global routes when no guild is provided", () => {
    expect(commandsRoute("111111111111111111", null)).toBe(
      "/applications/111111111111111111/commands",
    );
  });

  it("uses guild routes when a guild is provided", () => {
    expect(commandsRoute("111111111111111111", "222222222222222222")).toBe(
      "/applications/111111111111111111/guilds/222222222222222222/commands",
    );
  });
});
