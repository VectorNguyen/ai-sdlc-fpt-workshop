import { createBeServer } from "./app.js";

const PORT = Number(process.env.PORT ?? 4000);
const HOST = process.env.HOST ?? "0.0.0.0";

const server = createBeServer();
server.listen(PORT, HOST, () => {
  console.log(`[BE] Vector Core Team API listening on http://${HOST}:${PORT}`);
});
