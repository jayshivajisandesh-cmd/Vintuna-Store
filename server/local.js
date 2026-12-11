import { createServer } from "vite";
import app from "./app.js";

const port = Number(process.env.PORT) || 3000;
const vite = await createServer({
  server: { middlewareMode: true },
  appType: "spa"
});

app.use(vite.middlewares);
app.listen(port, () => {
  console.log(`Vintuna is running at http://localhost:${port}`);
});
