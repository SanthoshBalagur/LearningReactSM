import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { KeyWithAnyModel, LovInputValModel } from '../model/common-model';

type SavedGstAddress = {
  state: string;
  gstNumber: string;
  address: string;
  others: string;
  addressValues: string;
};

export type LovSliceState = {
  lov: KeyWithAnyModel & { gstAddress?: LovInputValModel[] };
  enableActDetector: boolean;
  gstAddressFormActive: boolean;
};

const initialState: LovSliceState = {
  lov: {},
  enableActDetector: true,
  gstAddressFormActive: false,
};

const lov = createSlice({
  name: 'lov',
  initialState: initialState,
  reducers: {
    setGstAddressList(state, action: PayloadAction<LovInputValModel[]>) {
      state.lov.gstAddress = action.payload;
    },
    addNewGstAddress(state, action: PayloadAction<SavedGstAddress>) {
      const { addressValues, ...location } = action.payload;
      const codeValue = JSON.stringify({ gstLocations: [location] });
      state.lov.gstAddress ??= [];
      state.lov.gstAddress.push({
        codeValue,
        codeDesc: [location.state, location.gstNumber, location.address].join('\n'),
        addedGstAddress: { codeValue, location: location.state, gstNumber: location.gstNumber, addressValues },
        editMode: true,
        collapse: false,
      });
    },
    updateGstAddress(state, action: PayloadAction<{ codeValue: string; address: SavedGstAddress }>) {
      const options = state.lov.gstAddress ?? [];
      const index = options.findIndex((item) => item.codeValue === action.payload.codeValue);
      if (index >= 0) {
        const { addressValues, ...location } = action.payload.address;
        const codeValue = JSON.stringify({ gstLocations: [location] });
        options[index] = {
          codeValue,
          codeDesc: [location.state, location.gstNumber, location.address].join('\n'),
          addedGstAddress: { codeValue, location: location.state, gstNumber: location.gstNumber, addressValues },
          editMode: true,
          collapse: false,
        };
      }
    },
    deleteGstAddress(state, action: PayloadAction<string>) {
      state.lov.gstAddress = (state.lov.gstAddress ?? []).filter((item) => item.codeValue !== action.payload);
    },
    updateGstAddressFormInfo(state, action: PayloadAction<LovInputValModel[]>) {
      state.lov.gstAddress = action.payload;
      state.gstAddressFormActive = action.payload.some((item) => item.collapse === true);
    },
    setGstAddressFormActive(state, action: PayloadAction<boolean>) {
      state.gstAddressFormActive = action.payload;
      (state.lov.gstAddress ?? []).forEach((item) => {
        if (item.collapse) item.collapse = false;
      });
    },
    getLovData(state, action) {
      const newStage = action.payload;
      if (
        newStage &&
        newStage.value &&
        newStage.value.length > 1 &&
        newStage.label === 'businessActivity'
      ) {
        newStage.value.map((item: LovInputValModel) => {
          const russiaFieldDesc = item.codeDesc.match(/^(.*?)<br\s*\/?>(.*)$/i);
          if (russiaFieldDesc) {
            item['codeDesc'] = russiaFieldDesc[1].trim();
            item['subText'] = russiaFieldDesc[2].trim();
          }
          return item;
        });
      }
      if (!state.lov[newStage.label]) {
        state.lov[newStage.label] = newStage.value;
      }
    },
    setEnableActDetector(state, action) {
      state.enableActDetector = action.payload;
    },

    setLov(state, action) {
      const lovDetails = action.payload;
      const lovList =
        typeof lovDetails?.value === 'string'
          ? JSON.parse(lovDetails.value)
          : (lovDetails?.value ?? {});

      state.lov = { ...state.lov, ...lovList };
    },
  },
});

export const lovAction = lov.actions;

export default lov;
