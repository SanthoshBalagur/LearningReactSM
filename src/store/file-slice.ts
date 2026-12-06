import { createSlice } from '@reduxjs/toolkit';

export type FileEntry = {
  progress?: number;
  status?: string;
  file?: File;
  base64File?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  fileExtenstion?: string;
  error?: string;
  isManualUpload?: boolean;
  docId?: unknown;
  deleteState?: {
    status?: string;
    error?: unknown;
    data?: unknown;
  };
  preview?: {
    status?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type FileSliceState = Record<string, FileEntry>;

const initialState: FileSliceState = {};

const fileSlice = createSlice({
  name: 'file',
  initialState,
  reducers: {
    setProgress: (state, { payload }) => {
      const { fieldName, progress } = payload;
      if (!state[fieldName]) {
        state[fieldName] = {};
      }
      state[fieldName].progress = progress;
    },
    manipulateState: (state, { payload: { fieldName, ...data } }) => {
      if (state[fieldName]) {
        state[fieldName] = {
          ...state[fieldName],
          ...data,
        };
      } else {
        state[fieldName] = {
          ...data,
        };
      }
    },
    setDocData: (state, action) => {
      state['docDatas'] = action.payload;
    },
  },
});

export const { setProgress, manipulateState, setDocData } = fileSlice.actions;

export default fileSlice;
