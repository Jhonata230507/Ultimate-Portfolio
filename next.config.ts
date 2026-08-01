import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // There is a stray lockfile in the parent directory; pin the root so
    // Turbopack does not infer C:\Users\jhona as the workspace.
    root: path.resolve("."),
  },
};

export default nextConfig;
