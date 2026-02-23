export const numerifyFields = <T extends Record<string, unknown>>(
  input: T,
  ...fields: Array<keyof T>
) => {
  return Object.fromEntries(
    Object.entries(input).map((entry) => {
      const [key, value] = entry;
      if (!fields.includes(key)) {
        return entry;
      }

      return [key, Number(value)];
    }),
  );
};
