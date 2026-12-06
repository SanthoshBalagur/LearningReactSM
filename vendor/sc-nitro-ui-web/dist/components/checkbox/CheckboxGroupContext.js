import { createContext, useContext } from 'react';

const CheckboxGroupContext = createContext(null);
const useCheckboxGroup = () => {
  return useContext(CheckboxGroupContext);
};

export { CheckboxGroupContext, useCheckboxGroup };
