import type { RootState } from '../store/store';

export type KeyWithAnyModel = Record<string, any>;

export type KeyStringModel = Record<string, any>;

export type StoreModel = {
  [K in keyof RootState]-?: NonNullable<RootState[K]>;
};

export interface FieldsetModel {
  field_set_name: string;
  field_set_sub_label?: string;
  fields: KeyWithAnyModel[];
  [key: string]: any;
}

export interface ValidationObjModel {
  nonEditable: string[];
  hidden: string[];
  modifyVisibility?: string[];
  fieldSetNameChange?: string[];
}

export interface LovInputValModel {
  codeValue: string;
  codeDesc: string;
  checked?: boolean;
  disabled?: boolean;
  editMode?: boolean;
  collapse?: boolean;
  [key: string]: any;
}

export interface UserFields {
  applicants: KeyWithAnyModel;
  [key: string]: any;
}

export interface TnCModel {
  termId?: string;
  termName?: string;
  termVersion?: string;
  termRead?: string;
  termDownload?: string;
  termPdf?: string;
  checked?: boolean;
  disabled?: boolean;
  [key: string]: any;
}

export type LoaderStatus = 'idle' | 'pending' | 'success' | 'error';

export type UploadStatus = 'idle' | 'pending' | 'uploading' | 'success' | 'error' | string;
