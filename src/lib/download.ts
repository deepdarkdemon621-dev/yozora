import dayjs from "dayjs";

function formatTimestamp(date: Date): string {
  return dayjs(date).format("YYYYMMDD-HHmmss");
}

function getDefaultFilename(): string {
  return `snowflake-${formatTimestamp(new Date())}.png`;
}

export function canvasToDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL("image/png");
}

export function downloadSnowflake(canvas: HTMLCanvasElement, filename?: string): void {
  const dataUrl = canvasToDataUrl(canvas);
  const link = document.createElement("a");

  link.href = dataUrl;
  link.download = filename ?? getDefaultFilename();
  link.click();
}
