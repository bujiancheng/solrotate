import "dotenv/config";
import app from "./app";

const PORT = Number(process.env.PORT || 3040);
app.listen(PORT, () => {
  console.log(`SolRotate listening on http://localhost:${PORT}`);
});
