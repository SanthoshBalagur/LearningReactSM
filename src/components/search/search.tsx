import {
  memo,
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { Label, SearchBar } from 'sc-nitro-ui-web';
import { fetchApiData } from '../../utils/api';
import { useDispatch, useSelector } from 'react-redux';
import './search.scss';
import { stagesAction } from '../../store/stage-sclice';
import { fieldError } from '../../utils/fieldLevelError';
import type { KeyWithAnyModel, StoreModel } from '../../model/common-model';
import type { AppDispatch } from '../../store/store';
import {
  PAN_DEFAULT_ERROR,
  PAN_FORMAT_ERROR,
  PAN_INVALID_CHARACTERS,
  PAN_TRAILING_SPACE,
} from '../../assets/lang/en/json/fieldNameErrors.json';
import { STAGES, PAN_REGEX } from '../../assets/lang/en/json/constants.json';

const PAN_TRAILING_SPACE_REGEX = new RegExp(PAN_REGEX.TRAILING_SPACE);
const PAN_INVALID_CHARACTERS_REGEX = new RegExp(PAN_REGEX.INVALID_CHARACTERS);
const PAN_ALPHANUMERIC_REGEX = new RegExp(PAN_REGEX.ALPHANUMERIC);

interface SearchFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name: string;
  placeholder?: string;
  disabled?: boolean;
}

interface SearchProps {
  data: SearchFieldConfig;
  handleCallback: (fieldProps: SearchFieldConfig, value: string) => void;
  handleFieldDispatch: (fieldName: string, value: string) => void;
}

const Search = memo(({ data, handleCallback, handleFieldDispatch }: SearchProps) => {
  const { fieldName, label_name: labelName, placeholder, disabled = false } = data;

  const dispatch = useDispatch<AppDispatch>();

  /*
   * Maintains user input, validation message, and async loading state.
   * These values control search behavior and input interactivity.
   */
  const [value, setValue] = useState<string>('');
  const [error, setError] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
  const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);

  useEffect(() => {
    const stagesSelectorValue = stagesSelector.applicants?.[currentStages];
    const fieldValue = stagesSelectorValue?.[fieldName];
    setValue(fieldValue || '');
    if (fieldValue && fieldValue.length > 0) {
      handleCallback(data, fieldValue);
      handleFieldDispatch(fieldName, fieldValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /*
   * Syncs local error state with global field-level validation state.
   * Displays default PAN error when the stage marks this field invalid.
   */
  useEffect(() => {
    if (fieldError(fieldErrorSelector, data)) {
      setError(PAN_DEFAULT_ERROR);
    } else {
      setError('');
    }
  }, [fieldErrorSelector, data, labelName]);

  /*
   * Handles PAN input changes and applies inline validation rules.
   * Clears stale errors before evaluating new value constraints.
   */
  const changeHandler = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      setValue(newValue);
      if (error) {
        setError('');
      }

      if (PAN_TRAILING_SPACE_REGEX.test(newValue)) {
        setError(PAN_TRAILING_SPACE);
      } else if (PAN_INVALID_CHARACTERS_REGEX.test(newValue)) {
        setError(PAN_INVALID_CHARACTERS);
      } else if (PAN_ALPHANUMERIC_REGEX.test(newValue) === false) {
        setError(PAN_DEFAULT_ERROR);
      } else if (newValue.length < 8) {
        setError(PAN_FORMAT_ERROR);
      }
    },
    [error]
  );

  /*
   * Triggers PAN search request after validating sanitized input.
   * Updates Redux entity data and parent field callbacks on success.
   */
  const triggerSearch = useCallback(() => {
    const trimmedValue = value.trim();
    if (error || !trimmedValue) {
      setSearchLoading(false);
      setError(PAN_DEFAULT_ERROR);
      return;
    }

    setSearchLoading(true);
    fetchApiData(dispatch, { name: STAGES.SEARCH, payload: { panNumber: trimmedValue } })
      .then(() => {
        handleCallback(data, trimmedValue);
        handleFieldDispatch(fieldName, trimmedValue);
        dispatch(stagesAction.setEntityValue());
        setError('');
      })
      .finally(() => {
        setSearchLoading(false);
      });
  }, [data, dispatch, error, fieldName, handleCallback, handleFieldDispatch, value]);

  /*
   * Executes search on Enter key press from search container.
   * Prevents duplicate logic by delegating to triggerSearch.
   */
  const onSearchKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter') {
        triggerSearch();
      }
    },
    [triggerSearch]
  );

  /*
   * Handles click on search icon/button.
   * Delegates execution to shared triggerSearch handler.
   */
  const onSearchClick = useCallback(() => {
    triggerSearch();
  }, [triggerSearch]);

  /*
   * Clears current input value and error state.
   * Invoked by SearchBar clear action.
   */
  const clearHandler = useCallback(() => {
    if (value || error) {
      setValue('');
      setError('');
    }
  }, [error, value]);

  return (
    <div className="search">
      <div className="search-container">
        <Label htmlFor={fieldName}>{labelName}</Label>
        <div className="search-right-content">
          <SearchBar
            onChange={changeHandler}
            onClear={clearHandler}
            onSearchClick={onSearchClick}
            placeholder={placeholder}
            value={value}
            variant="page"
            id={fieldName}
            name={fieldName}
            className={error ? 'search-error' : ''}
            aria-label={fieldName}
            disabled={searchLoading || disabled}
            onKeyDown={onSearchKeyDown}
          />
          {error && <div className="error-msg">{error}</div>}
        </div>
      </div>
    </div>
  );
});

export default Search;
