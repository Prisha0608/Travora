import mongoose from "mongoose";
import dns from "node:dns";
import logger from "../utils/logger.js";
dns.setServers(["1.1.1.1", "1.0.0.1"]);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info("MongoDB connected", {
  host: conn.connection.host,
});
  } catch (error) {
    logger.error("MongoDB connection error", {
  error: error.message,
});
    process.exit(1);
  }
};

export default connectDB;