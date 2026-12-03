import { fileURLToPath } from "node:url";
import { createApp, createHttpServer } from "./app.ts";
import { AuthService } from "./auth.ts";
import { authFilePath, readGitHubApp, sessionDirs } from "./config.ts";
import { createDevServer } from "./dev.ts";
import { SessionIndex } from "./sessions.ts";
import { TokenStore } from "./tokenStore.ts";

const port = Number(process.env.PORT ?? 6789);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`Invalid PORT: ${process.env.PORT}`);
    process.exit(1);
}

const dev = process.argv.includes("--dev");
const dirs = sessionDirs();
const sessions = new SessionIndex(dirs.desktop, dirs.projects);
const app = readGitHubApp();
const auth = new AuthService({ app, store: new TokenStore(authFilePath()) });

const server = dev
    ? await createDevServer(createApp({ sessions, auth, webRoot: null }))
    : createHttpServer(createApp({ sessions, auth, webRoot: fileURLToPath(new URL("../web/dist", import.meta.url)) }));

server.listen(port, "127.0.0.1", () => {
    console.log(`Serving the dashboard${dev ? " with Vite" : ""} on http://localhost:${port}/`);
    if (!app) console.log("No GitHub App client id is configured: signing in takes a pasted token");
    else if (!app.clientSecret) console.log("No GitHub App client secret is configured: sign in again every 8 hours");
});
