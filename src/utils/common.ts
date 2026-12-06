import { store } from '../store/store';

/**
 * Method used to get the query param from url
 * @param name url string name
 * @returns
 */
export const getUrl = {
  getStages() {
    return store.getState().stages;
  },
  getLovList() {
    return store.getState().lov;
  },
};

export const fieldNameFormat = (data: string) => {
  const str = data.replace('profile', '');
  const result = str.charAt(0).toLowerCase() + str.slice(1);
  return result;
};
