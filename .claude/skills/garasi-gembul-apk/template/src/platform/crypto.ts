// Hermes tidak punya crypto. Aturan game dan newSeed memakainya.
import { getRandomValues, randomUUID } from "expo-crypto";

const g = globalThis as unknown as { crypto?: object };
g.crypto = { ...g.crypto, getRandomValues, randomUUID };
