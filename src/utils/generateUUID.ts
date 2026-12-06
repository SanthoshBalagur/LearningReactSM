import { v4 as uuid } from 'uuid';

export const uuID = {
  get generateUUID() {
    return uuid();
  },
};

export default uuID;
