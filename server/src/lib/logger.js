import fs from "node:fs";
import path from "node:path";
import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";
const useFileLog = process.env.LOG_TO_FILE
  ? process.env.LOG_TO_FILE === "true"
  : !isProduction;

let destination;
export let logFilePath = null;

if (useFileLog) {
  try {
    const logsDir = path.resolve(process.cwd(), "logs");
    fs.mkdirSync(logsDir, { recursive: true });
    logFilePath = path.join(logsDir, "server.txt");
    destination = pino.destination({
      dest: logFilePath,
      mkdir: true,
      sync: false,
    });
  } catch {
    logFilePath = null;
    destination = undefined;
  }
}

const loggerOptions = {
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
    ],
    censor: "[Redacted]",
  },
};

const logger = destination
  ? pino(loggerOptions, destination)
  : pino(loggerOptions);

export default logger;
