import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Plus, Trash } from 'sc-nitro-icons';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import { CARD_HOLDER_TEXT, TNC_VALUES } from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { COUNTRY_CODE } from '../../assets/lang/en/json/mobileRegions.json';
import { getlabelData } from '../../utils/fetchLabelData';
import Text from '../text/text';
import './CardHolderDetails.scss';

interface CardHolderDetailsProps {
  data: KeyWithAnyModel;
  handleCallback: (field: KeyWithAnyModel, value: string | number) => void;
  handleFieldDispatch: (fieldName: string, value: string | number | KeyWithAnyModel) => void;
}

type Cardholder = { id: number; name: string; mobileNo: string };
type SavedCardholder = Omit<Cardholder, 'id'> & { countryCode?: string };
type CardholderFieldName = Extract<
  Exclude<keyof Cardholder, 'id'>,
  typeof FIELD_NAME.CARD_HOLDER_NAME | typeof FIELD_NAME.CARD_HOLDER_MOBILE_NO
>;
type CardholderField = KeyWithAnyModel & { fieldName: CardholderFieldName };

const createSupplementaryCardholder = (id: number, name = '', mobileNo = ''): Cardholder => ({
  id,
  name,
  mobileNo,
});

/*
 * Renders primary and supplementary cardholders from the existing stage configuration.
 */
const CardHolderDetails = React.memo(
  ({ data, handleCallback, handleFieldDispatch }: CardHolderDetailsProps) => {
    const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
    const forms = useSelector((state: StoreModel) => state.stages.forms);
    const savedCardholders = useSelector(
      (state: StoreModel) => state.stages.stages?.applicants?.[currentStage]?.[data.fieldName]
    );
    const submittedDetails = useSelector(
      (state: StoreModel) => state.stages.userInput?.applicants?.[data.fieldName]
    );
    /*
     * Restores all saved rows or initializes one empty primary row when mounted.
     */
    const [cardholders, setCardholders] = useState<Cardholder[]>(() =>
      savedCardholders?.length
        ? savedCardholders.map((row: SavedCardholder, id: number) =>
            createSupplementaryCardholder(
              id,
              row.name,
              row.mobileNo && !row.mobileNo.includes(COUNTRY_CODE.HYPHEN)
                ? `${row.countryCode ?? COUNTRY_CODE.PLUSE_NINE_ONE}${COUNTRY_CODE.HYPHEN}${row.mobileNo}`
                : row.mobileNo
            )
          )
        : [createSupplementaryCardholder(Number(TNC_VALUES.ZERO))]
    );
    const nextId = useRef(cardholders.length);
    /*
     * Finds configured name/mobile templates and merges their stage labels, like Accordion.
     */
    const fields = useMemo(() => {
      const childFields = (forms?.[currentStage] ?? []).filter(
        (field: KeyWithAnyModel | string | null): field is CardholderField =>
          typeof field === 'object' &&
          field !== null &&
          'fieldName' in field &&
          (field.fieldName === FIELD_NAME.CARD_HOLDER_NAME ||
            field.fieldName === FIELD_NAME.CARD_HOLDER_MOBILE_NO)
      );
      return getlabelData(childFields, currentStage) as CardholderField[];
    }, [forms, currentStage]);

    /*
     * Removes UI identifiers and publishes the complete group only when its value changes.
     * Removes leading and trailing name whitespace before publishing without changing the editable input.
     * Text reports invalid values as empty strings, so incomplete groups publish an empty value.
     */
    useEffect(() => {
      const details = cardholders.map(({ name, mobileNo }) => ({
        name: name.trim(),
        mobileNo,
      }));
      const complete = details.every(
        (row) => row.name && row.mobileNo.split(COUNTRY_CODE.HYPHEN)[1]?.trim()
      );
      const value = complete ? details : '';
      if (JSON.stringify(submittedDetails) !== JSON.stringify(value)) {
        handleCallback(data, complete ? JSON.stringify(details) : '');
        handleFieldDispatch(data.fieldName, value);
      }
    }, [cardholders, submittedDetails, data, handleCallback, handleFieldDispatch]);

    const handleFieldChange = (
      id: number,
      fieldName: CardholderFieldName,
      value: string | number
    ) => {
      setCardholders((rows) =>
        rows.map((row) => (row.id === id ? { ...row, [fieldName]: String(value) } : row))
      );
    };

    /*
     * Appends an empty supplementary row and reserves the next unique UI identifier.
     */
    const handleAddCardholder = () => {
      const row = createSupplementaryCardholder(nextId.current++);
      setCardholders((rows) => [...rows, row]);
    };

    const handleDeleteCardholder = (id: number) => {
      setCardholders((rows) => rows.filter((row, index) => index === 0 || row.id !== id));
    };

    return (
      <div className="card-holder-details">
        <div className="stage-header">{data.field_set_name}</div>
        {cardholders.map((row, index) => (
          <div className="card-holder-details__row" key={row.id}>
            <h3 className="card-holder-details__heading">
              {CARD_HOLDER_TEXT.HOLDER_LABEL} {index + 1}
            </h3>
            {fields.map((field) => (
              <Text
                key={field.fieldName}
                data={{
                  ...field,
                  fieldName: `${CARD_HOLDER_TEXT.SUPPLEMENTARY_FIELD_PREFIX}${row.id}_${field.fieldName}`,
                  value: row[field.fieldName],
                }}
                handleCallback={() => {}}
                handleFieldDispatch={(_, value) =>
                  handleFieldChange(row.id, field.fieldName, value)
                }
              />
            ))}
            {index > 0 && (
              <button
                type="button"
                className="card-holder-details__delete"
                aria-label={`${CARD_HOLDER_TEXT.DELETE} ${CARD_HOLDER_TEXT.HOLDER_LABEL} ${index + 1}`}
                onClick={() => handleDeleteCardholder(row.id)}
              >
                <Trash aria-hidden="true" className="card-holder-details__delete-icon" />
                {CARD_HOLDER_TEXT.DELETE}
              </button>
            )}
          </div>
        ))}
        <button type="button" className="card-holder-details__add" onClick={handleAddCardholder}>
          <Plus aria-hidden="true" className="card-holder-details__add-icon" />
          {CARD_HOLDER_TEXT.ADD_SUPPLEMENTARY}
        </button>
      </div>
    );
  }
);

CardHolderDetails.displayName = 'CardHolderDetails';
export default CardHolderDetails;
