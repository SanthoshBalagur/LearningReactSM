import { PIN_INPUT_PATTERN } from './PinInput.js';

const isSingleNumericDigit = (value) => {
  return /^\d$/.test(value);
};
const isSingleAlphanumericCharacter = (value) => {
  return /^[0-9A-Za-z]$/.test(value);
};
const isValidCharacter = (value, pattern) => {
  if (pattern === PIN_INPUT_PATTERN.ALPHANUMERIC) return isSingleAlphanumericCharacter(value);
  return isSingleNumericDigit(value);
};
const joinPinDigits = (digits) => {
  return digits.map((value) => value || "").join("");
};
const areAllValidCharacters = (chars, pattern) => chars.every((char) => isValidCharacter(char, pattern));
const fillPinInputsFromPaste = (startIdx, pasteArray, innerValue, length) => {
  const newInnerValue = [...innerValue];
  let filledCount = 0;
  for (let i = startIdx; i < length && filledCount < pasteArray.length; i++) {
    newInnerValue[i] = pasteArray[filledCount];
    filledCount++;
  }
  return { newInnerValue, filledCount };
};

export { areAllValidCharacters, fillPinInputsFromPaste, isSingleAlphanumericCharacter, isSingleNumericDigit, isValidCharacter, joinPinDigits };
