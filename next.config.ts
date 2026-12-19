import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // There is a stray lockfile in the parent directory; pin the root so
    // Turbopack does not infer C:\Users\jhona as the workspace.
    root: path.resolve("."),
  },

  /* ------------------------------------------------------------------
     Hosts allowed to load the dev server's internals.

     In development Next serves `/_next/*` and the HMR websocket only to
     `localhost` and whatever host it was started with, and answers anything
     else with a 403. That is a sensible default — it stops a page on another
     site pulling your dev bundles — and it is also what makes a phone on the
     same wifi a second-class client: the page itself loads, because a plain
     navigation sends no `Origin` header, but the websocket does send one, so
     hot reload silently stops working and you are left reloading by hand
     wondering why nothing changes.

     Wildcards match a segment at a time, so the subnet entry keeps working
     when the router hands this machine a different lease. Dev only — Next
     ignores this in a production build, and none of it widens anything about
     the deployed site.
  ------------------------------------------------------------------- */
  allowedDevOrigins: [
    "192.168.20.*", // this machine on the LAN, whatever lease it holds
    "*.devtunnels.ms", // VS Code's "Forward a Port"
    "*.ngrok-free.app",
    "*.trycloudflare.com",
  ],
};

export default nextConfig;
