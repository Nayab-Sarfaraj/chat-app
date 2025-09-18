import "dotenv/config";
import { ENV } from "./config/env.js";
import { server } from "./server.js";


const PORT = ENV.PORT || 5000;

server.listen(PORT, () => console.log(`SERVER RUNNING ON PORT ${PORT}`));
