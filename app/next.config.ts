import type { NextConfig } from "next";

const config: NextConfig = {
  // The badge sits on top of the game's bottom menu on a phone.
  devIndicators: false,
  // Keeps `next dev` from writing AGENTS.md into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
