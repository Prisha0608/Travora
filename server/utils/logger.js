
import winston from "winston";

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "http",

  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss",
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),

  defaultMeta: {
    service: "travora-backend",
  },

  transports: [
    // Display logs in terminal
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),

    // Store all logs
    new winston.transports.File({
      filename: "logs/combined.log",
    }),

    // Store only error logs
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
    }),
  ],
});

export default logger;
