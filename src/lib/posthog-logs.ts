import { SeverityNumber } from "@opentelemetry/api-logs";
import { loggerProvider } from "../../instrumentation";

export const posthogLogger = loggerProvider?.getLogger(
  "camera-portfolio-posthog-logs",
);

export { SeverityNumber };
