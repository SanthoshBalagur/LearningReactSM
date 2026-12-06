import { stagesAction } from '../store/stage-sclice';
import type { AppDispatch } from '../store/store';
import type { KeyWithAnyModel } from '../model/common-model';

export const getFormConfig = (forms: KeyWithAnyModel[] | null) => {
  return async (dispatch: AppDispatch) => {
    if (forms) {
      const result = forms.reduce(function (data: KeyWithAnyModel, item: KeyWithAnyModel) {
        data[item.page] = data[item.page] || [];
        data[item.page].push(item);
        return data;
      }, Object.create(null));

      for (const key in result) {
        result[key].sort((prev: KeyWithAnyModel, acc: KeyWithAnyModel) => prev.seqNo - acc.seqNo);
      }
      const final = { ...result };
      dispatch(stagesAction.getStage(final));
    }
  };
};
