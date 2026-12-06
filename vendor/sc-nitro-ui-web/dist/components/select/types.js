const groupOptionsByLetter = (options) => {
  const groups = {};
  options.forEach((option) => {
    const firstLetter = option.label.charAt(0).toUpperCase();
    if (!groups[firstLetter]) {
      groups[firstLetter] = [];
    }
    groups[firstLetter].push(option);
  });
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)).map(([letter, opts]) => ({ letter, options: opts }));
};
const getUniqueLetters = (options) => {
  const letters = new Set(options.map((opt) => opt.label.charAt(0).toUpperCase()));
  return [...letters].sort((a, b) => a.localeCompare(b));
};

export { getUniqueLetters, groupOptionsByLetter };
