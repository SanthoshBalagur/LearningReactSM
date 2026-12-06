import { useContext, createContext } from 'react';

const RadioGroupContext = createContext(null);
const useRadioGroup = () => {
  return useContext(RadioGroupContext);
};

export { RadioGroupContext, useRadioGroup };
