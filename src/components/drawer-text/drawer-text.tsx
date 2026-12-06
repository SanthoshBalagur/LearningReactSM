import React, { useCallback, useEffect, useState } from 'react';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import '../text/text.scss';
import './drawer-text.scss';
import { useSelector } from 'react-redux';
import { Drawer, Input, Textarea } from 'sc-nitro-ui-web';
import { fieldError } from '../../utils/fieldLevelError';
import APP_CONSTANTS, {
  DRAWER_TEXT,
  VALIDATION_MESSAGES,
} from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { CaretRight } from 'sc-nitro-icons';
import { BUSINESS } from '../../assets/lang/en/json/labelName.json';

interface DrawerTextProps {
  data: KeyWithAnyModel;
  handleCallback: (fieldProps: KeyWithAnyModel, value: string) => void;
  handleFieldDispatch: (fieldName: string, value: string) => void;
}

/*
 * Hosts a Textarea inside a Drawer for multi-line editing. Edits made
 * inside the drawer stay local (draftValue) and are only forwarded to the
 * real store/form handlers when the user taps Confirm.
 */
const DrawerText = React.memo(({ data, handleCallback, handleFieldDispatch }: DrawerTextProps) => {
  const {
    fieldName,
    label_name: labelName,
    placeholder,
    mandatory,
    disabled = DRAWER_TEXT.DEFAULT_DISABLED,
    minLength,
    maxLength,
  } = data;

  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
  const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
  const stagedValue = useSelector((state: StoreModel) => {
    const applicantDetails = state.stages.stages?.applicants?.[currentStage];
    return applicantDetails?.[fieldName] ?? applicantDetails?.company?.[fieldName];
  });
  const userInputValue = useSelector(
    (state: StoreModel) => state.stages.userInput?.applicants?.[fieldName]
  );
  const resolvedValue = String(userInputValue ?? stagedValue ?? data.value ?? '');

  const [committedValue, setCommittedValue] = useState<string>('');
  const [draftValue, setDraftValue] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);

  /* Sync actual value changes, not recreated conditional-field config objects. */
  useEffect(() => {
    setCommittedValue(resolvedValue);
  }, [resolvedValue, currentStage, fieldName]);

  const getRequiredError = (value: string): string =>
    mandatory === APP_CONSTANTS.Y_N_VALUES.Y && !value.trim()
      ? VALIDATION_MESSAGES.REQUIRED_FIELD.replace(DRAWER_TEXT.LABEL_PLACEHOLDER, labelName)
      : '';

  const error = fieldError(fieldErrorSelector, data) ? getRequiredError(committedValue) : '';
  const draftError = getRequiredError(draftValue);

  const openDrawer = useCallback(() => {
    setDraftValue(committedValue);
    setIsOpen(true);
  }, [committedValue]);

  /* Discards any in-drawer edits, keeping the previously committed value. */
  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  /* Commits whatever the inner Text field last emitted as its validated value. */
  const handleConfirm = useCallback(() => {
    setCommittedValue(draftValue);
    setIsOpen(false);
    handleCallback(data, draftValue);
    handleFieldDispatch(fieldName, draftValue);
  }, [draftValue, data, fieldName, handleCallback, handleFieldDispatch]);

  /* Stacks label/field vertically (indented under Primary Industry) instead of the default row layout */
  const isStackedField = fieldName === FIELD_NAME.NATURE_OF_BUSINESS;

  /* "Update" once a value was already committed, "Confirm" for a fresh entry */
  const confirmBtnLabel = committedValue.trim()
    ? BUSINESS.DRAWER_TEXT.UPDATE
    : BUSINESS.DRAWER_TEXT.CONFIRM;
  const isConfirmDisabled = isStackedField && !draftValue.trim();
  const footerButtonAriaProps = {
    isDisabled: isConfirmDisabled,
    'aria-disabled': isConfirmDisabled,
  };

  const renderEditIcon = () => (
    <CaretRight
      className="drawer-text__edit-icon"
      width={DRAWER_TEXT.EDIT_ICON_SIZE}
      height={DRAWER_TEXT.EDIT_ICON_SIZE}
    />
  );

  const getDrawerContentProps = () => {
    if (!isOpen) {
      return {};
    }

    return {
      customContent: (
        <div className="drawer-text__content">
          <Textarea
            id={`${fieldName}-${DRAWER_TEXT.INPUT_ID_SUFFIX}`}
            value={draftValue}
            placeholder={placeholder}
            minLength={minLength}
            maxLength={maxLength}
            showCharacterCount={!!maxLength}
            disabled={disabled}
            aria-label={labelName}
            errMessage={draftError}
            onChange={(e) => setDraftValue(e.target.value)}
          />
        </div>
      ),
    };
  };

  return (
    <div className={`text drawer-text${isStackedField ? ' drawer-text--stacked' : ''}`}>
      <label>{labelName}</label>
      <div className="text__input-wrapper">
        <div className="text__input-inner">
          <Input
            type={DRAWER_TEXT.INPUT_TYPE}
            id={`${fieldName}-${DRAWER_TEXT.TRIGGER_ID_SUFFIX}`}
            value={committedValue}
            placeholder={placeholder}
            readOnly={DRAWER_TEXT.INPUT_READ_ONLY}
            disabled={disabled}
            onFocus={openDrawer}
            onClick={openDrawer}
            aria-label={BUSINESS.DRAWER_TEXT.EDIT_ARIA_LABEL.replace(
              DRAWER_TEXT.LABEL_PLACEHOLDER,
              labelName
            )}
            aria-invalid={!!error}
            status={
              (error
                ? DRAWER_TEXT.INPUT_STATUS.ERROR
                : DRAWER_TEXT.INPUT_STATUS.DEFAULT) as React.ComponentProps<typeof Input>['status']
            }
            errMessage={error}
            suffix={renderEditIcon()}
          />
        </div>
      </div>
      {!data.excludeFromFormData && (
        <input type={DRAWER_TEXT.HIDDEN_INPUT_TYPE} name={fieldName} value={committedValue} />
      )}
      <Drawer
        show={isOpen}
        title={labelName}
        drawerClassName="drawer-text__drawer"
        appendToRoot={DRAWER_TEXT.APPEND_TO_ROOT}
        closeOnOverlayClick={DRAWER_TEXT.CLOSE_ON_OVERLAY_CLICK}
        showLeftClose={DRAWER_TEXT.SHOW_LEFT_CLOSE}
        confirmBtnLabel={confirmBtnLabel}
        footerButtonAriaProps={footerButtonAriaProps}
        onConfirm={handleConfirm}
        onClose={handleClose}
        {...getDrawerContentProps()}
      />
    </div>
  );
});

DrawerText.displayName = 'DrawerText';

export default DrawerText;
