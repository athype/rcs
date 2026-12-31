export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string, error?: unknown): void;
}

type LogLevel = "INFO" | "WARN" | "ERROR";

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? `${error.name}: ${error.message}`;
  }
  return String(error);
}

function write(level: LogLevel, scope: string, message: string, error?: unknown): void {
  const line = `${new Date().toISOString()} ${level.padEnd(5)} [${scope}] ${message}`;
  const stream = level === "INFO" ? process.stdout : process.stderr;
  stream.write(`${line}\n`);
  if (error !== undefined) {
    stream.write(`${formatError(error)}\n`);
  }
}

export function createLogger(scope: string): Logger {
  return {
    info: (message) => write("INFO", scope, message),
    warn: (message) => write("WARN", scope, message),
    error: (message, error) => write("ERROR", scope, message, error),
  };
}
