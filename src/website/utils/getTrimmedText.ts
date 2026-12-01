export const getTrimmedText = ({
  text,
  length,
}: {
  text: string;
  length: number;
}) => {
  if (!text) return null;

  const words = text.trim().split(/\s+/);

  return words.length > length
    ? words.slice(0, length).join(" ") + "..."
    : text.trim();
};
