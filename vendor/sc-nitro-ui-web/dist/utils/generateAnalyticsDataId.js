const generateAnalyticsDataId = (value) => {
  if (!value) return "000000000000";
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + (value.codePointAt(i) ?? 0);
    hash = Math.trunc(hash);
  }
  return Math.abs(hash).toString().padStart(12, "0").slice(0, 12);
};

export { generateAnalyticsDataId };
