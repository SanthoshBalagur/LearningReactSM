import { STAGES, Y_N_VALUES } from '../assets/lang/en/json/constants.json';
import type { KeyWithAnyModel } from '../model/common-model';
import { lovAction } from '../store/lov-slice';
import type { AppDispatch } from '../store/store';
import { submitApiHandler } from './submit-service';

interface GstLocation {
  state: string;
  address: string;
  gstNumber: string;
}

export const saveGstAddress = (dispatch: AppDispatch, location: GstLocation) =>
  submitApiHandler(dispatch, {
    name: STAGES.GST_SAVE,
    payload: { ...location, others: 'Y' },
  });

export const deleteGstAddress = (dispatch: AppDispatch, location: GstLocation) =>
  submitApiHandler(dispatch, {
    name: STAGES.GST_DELETE,
    payload: { state: location.state, address: location.address, gstNumber: location.gstNumber, others: 'Y' },
  });

export const loadGstAddresses = async (dispatch: AppDispatch) => {
  const response = await submitApiHandler(dispatch, {
    name: STAGES.GST_GET_LIST,
    payload: {},
  });
  const locations = Array.isArray(response?.gstLocations) ? response.gstLocations : [];
  const gstAddressList = locations.map((location: KeyWithAnyModel) => ({
    codeValue: JSON.stringify({ gstLocations: [location] }),
    codeDesc: [location.state, location.gstNumber, location.address].filter(Boolean).join('\n'),
    editMode: location.editMode ?? (location.others === Y_N_VALUES.Y),
    collapse: false,
  }));

  dispatch(lovAction.setGstAddressList(gstAddressList));

  return response;
};