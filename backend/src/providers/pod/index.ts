import { env } from "../../config/env.js";
import { MockQikinkProvider } from "./MockQikinkProvider.js";
import { PODProvider } from "./PODProvider.js";
import { QikinkProvider } from "./QikinkProvider.js";

const mockProvider = new MockQikinkProvider();
const qikinkProvider = new QikinkProvider();

export function getActivePODProvider(): PODProvider {
  if (env.POD_PROVIDER === "qikink") {
    return qikinkProvider;
  }
  return mockProvider;
}

export function getPODProviderByName(name: string): PODProvider {
  if (name === "qikink") return qikinkProvider;
  return mockProvider;
}
