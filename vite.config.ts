import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The diff view's highlighter registers every language highlight.js has when it loads, which makes
// that one library about 900 kB minified. It is fetched only with the Changes tab, in a chunk of its
// own, so the warning allows for it; every chunk the list loads stays under 500 kB.
const HIGHLIGHT_CHUNK_KB = 1000;

export default defineConfig({
    root: fileURLToPath(new URL("./web", import.meta.url)),
    plugins: [react()],
    build: {
        outDir: "dist",
        emptyOutDir: true,
        chunkSizeWarningLimit: HIGHLIGHT_CHUNK_KB,
        rolldownOptions: {
            output: {
                codeSplitting: {
                    // Only libraries the first page needs anyway, and the lazily loaded highlighter: a
                    // catch-all vendor group would pull the Changes tab's libraries into the first load.
                    groups: [
                        { name: "highlight", test: /node_modules[\\/]highlight\.js[\\/]/ },
                        { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
                        { name: "tanstack", test: /node_modules[\\/]@tanstack[\\/]/ },
                    ],
                },
            },
        },
    },
});
