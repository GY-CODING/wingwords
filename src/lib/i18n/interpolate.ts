/** Fills `{name}` placeholders; unknown ones stay as they are. */
export function interpolate(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replaceAll(/\{(\w+)\}/g, (_, key: string) =>
    String(params[key] ?? `{${key}}`)
  );
}
