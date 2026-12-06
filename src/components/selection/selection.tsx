import { useCallback, useEffect, useMemo, useState } from 'react';
import { Label, Select } from 'sc-nitro-ui-web';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { useDispatch, useSelector } from 'react-redux';
import './selection.scss';
import { fieldError } from '../../utils/fieldLevelError';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
import { BUSINESS } from '../../assets/lang/en/json/labelName.json';
import APP_CONSTANTS from '../../assets/lang/en/json/constants.json';
import { fieldNameFormat } from '../../utils/common';
import { stagesAction } from '../../store/stage-sclice';
import type { AppDispatch } from '../../store/store';
import { getFields } from '../../utils/conditionalFields';
import renderComponent from '../renderer/renderer';
import { Plus } from 'sc-nitro-icons';
import SelectionDrilldownDrawer from './selection-drilldown-drawer';
import type { NestedLovItem } from './selection-drilldown-drawer';
import CountryFlags from './country-flags';

const { REQUIRED_FIELD, LABEL, DEFAULT_FIELD_LABEL } = APP_CONSTANTS.VALIDATION_MESSAGES;
const DEFAULT_REQUIRED_MESSAGE = REQUIRED_FIELD.replace(LABEL, DEFAULT_FIELD_LABEL);

const imageModules = import.meta.glob('../../assets/images/*.svg', {
  import: 'default',
}) as Record<string, () => Promise<string>>;

const imageModuleByName = Object.keys(imageModules).reduce(
  (acc: Record<string, () => Promise<string>>, path: string) => {
    const fileName = path.split('/').pop()?.replace('.svg', '');
    if (fileName) {
      acc[fileName] = imageModules[path];
    }
    return acc;
  },
  {}
);

const resolveImageLoader = (codeValue: string): (() => Promise<string>) | undefined => {
  return imageModuleByName[codeValue];
};

const loadImageSource = async (codeValue: string): Promise<string> => {
  const loader = resolveImageLoader(codeValue);
  if (!loader) {
    return '';
  }

  try {
    return await loader();
  } catch {
    return '';
  }
};

const loadIconsForCodes = async (codeValues: string[]): Promise<Record<string, string>> => {
  const loaded: Record<string, string> = {};

  for (const codeValue of codeValues) {
    const source = await loadImageSource(codeValue);
    if (source) {
      loaded[codeValue] = source;
    }
  }

  return loaded;
};

/**
 * Finds the chain of nodes (root...leaf) leading to codeValue, so a previously
 * selected drill-down value can be turned back into a breadcrumb trail on reopen.
 */
const renderOptionIcon = (
  fieldName: string,
  codeValue: string,
  imageSource: string | undefined,
  title: string
) => {
  if (fieldName === FIELD_NAME.FCY_CURRENCIES) {
    return <CountryFlags currency={codeValue} />;
  }

  return imageSource ? (
    <img src={imageSource} alt={title} width={24} height={24} loading="lazy" />
  ) : null;
};

const findPathToCode = (
  items: NestedLovItem[],
  codeValue: string,
  path: NestedLovItem[] = []
): NestedLovItem[] => {
  for (const item of items) {
    const nextPath = [...path, item];
    if (item.codeValue === codeValue) {
      return nextPath;
    }
    if (item.nestedFields?.length) {
      const found = findPathToCode(item.nestedFields, codeValue, nextPath);
      if (found.length) {
        return found;
      }
    }
  }
  return [];
};

interface SearchFieldConfig extends KeyWithAnyModel {
  fieldName: string;
  label_name?: string;
  placeholder?: string;
  disabled?: boolean;
}

interface SearchProps {
  data: SearchFieldConfig;
  handleCallback?: (fieldProps: KeyWithAnyModel, value: string | number) => void;
  handleFieldDispatch?: (fieldName: string, value: string | number) => void;
  excludeFromFormData?: boolean;
  errorFieldName?: string; // NEW
  userSelection?: (field: string, res: string) => void;
  activeDirector?: LovInputValModel;
}

/**
 * Encapsulates the back-and-forth derivation of a field's staged value
 * from the applicants slice (top-level or nested under `company`),
 * falling back to the field config's own `value`.
 */
const useStagedFieldValue = (
  fieldName: string,
  fallbackValue: unknown,
  activeDirector?: LovInputValModel
): string => {
  const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
  const applicants = useSelector(
    (state: StoreModel) => state.stages.stages?.applicants?.[currentStage]
  );
  const applicantFormValuesSelector = useSelector(
    (state: StoreModel) => state.stages.applicantFormValues
  );

  return useMemo(() => {
    if (applicantFormValuesSelector?.length > 0) {
      const fIndex = applicantFormValuesSelector.findIndex(
        (item: KeyWithAnyModel) => item.applicantNo === activeDirector?.applicantNo
      );
      if (fIndex > -1) {
        return String(applicantFormValuesSelector[fIndex]?.[fieldNameFormat(fieldName)]);
      }
    } else if (activeDirector && applicants?.['applicant_' + activeDirector?.applicantNo]) {
      return String(
        applicants?.['applicant_' + activeDirector?.applicantNo]?.[fieldNameFormat(fieldName)] ??
          fallbackValue ??
          ''
      );
    }
    return String(
      applicants?.[fieldName] ?? applicants?.company?.[fieldName] ?? fallbackValue ?? ''
    );
  }, [applicants, fieldName, fallbackValue, activeDirector]);
};

const Selection = ({
  data,
  handleCallback,
  handleFieldDispatch,
  excludeFromFormData = false,
  errorFieldName,
  userSelection,
  activeDirector,
}: SearchProps) => {
  const {
    fieldName,
    label_name: labelName,
    mandatory,
    placeholder,
    lov_field_name,
    drawer_title,
  } = data;

  const lovSelector = useSelector((state: StoreModel) => state.lov.lov);
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);
  const currentStages = useSelector((state: StoreModel) => state.stages.currentStage);
  const formsSelector = useSelector((state: StoreModel) => state.stages.forms);
  /* whether the secondary-industry field should be revealed as a real Selection */
  const showSecondaryIndustry = useSelector(
    (state: StoreModel) => state.stages.showSecondaryIndustry
  );
  const dispatch = useDispatch<AppDispatch>();

  const stagedValue = useStagedFieldValue(fieldName, data?.value, activeDirector);
  const [selected, setSelected] = useState<string[] | null>(null);
  const [iconMap, setIconMap] = useState<Record<string, string>>({});
  // Until navigation starts, restore the path from the saved selection.
  const [navigationPath, setNavigationPath] = useState<NestedLovItem[] | null>(null);

  const lovItems = useMemo<NestedLovItem[]>(() => {
    if (!lov_field_name || !lovSelector?.[lov_field_name]) {
      return [];
    }

    return lovSelector[lov_field_name];
  }, [lovSelector, lov_field_name]);

  const stagedSelected = useMemo(
    () => (stagedValue ? stagedValue.split(',').filter(Boolean) : []),
    [stagedValue]
  );

  const selectedValue = selected ?? stagedSelected;

  /* only Primary/Secondary Industry drill into nested LOV options */
  const isDrillDownField =
    (fieldName === FIELD_NAME.PRIMARY_INDUSTRY || fieldName === FIELD_NAME.SECONDARY_INDUSTRY) &&
    lovItems.some((item: NestedLovItem) => item.nestedFields?.length);

  const selectedPath = useMemo(
    () =>
      navigationPath ??
      (isDrillDownField && selectedValue.length === 1
        ? findPathToCode(lovItems, selectedValue[0])
        : []),
    [navigationPath, isDrillDownField, lovItems, selectedValue]
  );

  /*
   * Resolves the currently visible LOV list from the breadcrumb trail: root items when
   * nothing is picked yet, a branch node's children while navigating into it, or a
   * finalized leaf's siblings (so the user can still pick a different leaf at that level).
   */
  const currentLevelItems = useMemo<NestedLovItem[]>(() => {
    if (selectedPath.length === 0) {
      return lovItems;
    }
    const lastNode = selectedPath[selectedPath.length - 1];
    if (lastNode.nestedFields?.length) {
      return lastNode.nestedFields;
    }

    const parent = selectedPath[selectedPath.length - 2];
    return parent?.nestedFields ?? lovItems;
  }, [selectedPath, lovItems]);

  const missingCodeValues = useMemo(
    () =>
      lovItems.length > 0
        ? lovItems.map((item) => item.codeValue).filter((codeValue) => !iconMap[codeValue])
        : [],
    [lovItems, iconMap]
  );

  useEffect(() => {
    if (missingCodeValues.length === 0) {
      return;
    }

    let cancelled = false;

    void loadIconsForCodes(missingCodeValues).then((loadedMap) => {
      if (cancelled || Object.keys(loadedMap).length === 0) {
        return;
      }

      setIconMap((prev) => ({
        ...prev,
        ...loadedMap,
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [missingCodeValues]);

  const regionOptions = useMemo(() => {
    if (currentLevelItems.length === 0) {
      return [];
    }

    return currentLevelItems.map((item: NestedLovItem) => {
      const [title, description = ''] = item.codeDesc.split('\n');
      const imageSource = iconMap[item.codeValue];
      const hasChildren = !!item.nestedFields?.length;
      const iconRender = renderOptionIcon(fieldName, item.codeValue, imageSource, title);

      return {
        ...item,
        id: item.codeValue,
        icon: iconRender,
        label: title,
        subLabel: description,
        showArrow: hasChildren,
        checked: !hasChildren && selectedValue.includes(item.codeValue),
      };
    });
  }, [currentLevelItems, iconMap, selectedValue, fieldName]);

  const errorLookupFieldName = errorFieldName ?? fieldName;

  const error =
    fieldError(fieldErrorSelector, { ...data, fieldName: errorLookupFieldName }) &&
    mandatory === APP_CONSTANTS.Y_N_VALUES.Y &&
    selectedValue.length === 0
      ? labelName?.trim() || DEFAULT_REQUIRED_MESSAGE
      : '';

  // All selection changes, including drill-down picks and clears, use this callback.
  const changeHandler = useCallback(
    (newValue: string[] | string) => {
      const normalizedValue = Array.isArray(newValue) ? newValue : [newValue];
      const valueAsString = normalizedValue.join(',');
      setSelected(normalizedValue);

      if (handleCallback && handleFieldDispatch) {
        handleCallback(data, valueAsString);
        handleFieldDispatch(fieldName, valueAsString);
      } else if (userSelection) {
        userSelection(fieldName, valueAsString);
      }
    },
    [data, fieldName, handleCallback, handleFieldDispatch, userSelection]
  );

  /*
   * Handles a tap on a drill-down option. Branch nodes extend the breadcrumb
   * trail and reveal their children; leaf nodes finalize the value, replacing
   * the trail's last entry if it was a previously finalized sibling leaf.
   */
  const handleDrilldownSelect = useCallback(
    (item: NestedLovItem, closeDrawer: () => void) => {
      const lastNode = selectedPath[selectedPath.length - 1];
      const isReplacingLeaf = !!lastNode && !lastNode.nestedFields?.length;
      const ancestorPath = isReplacingLeaf ? selectedPath.slice(0, -1) : selectedPath;

      setNavigationPath([...ancestorPath, item]);

      if (item.nestedFields?.length) {
        return;
      }

      changeHandler(item.codeValue);
      closeDrawer();
    },
    [selectedPath, changeHandler]
  );

  // Breadcrumb changes are draft navigation only; commit a value only on a leaf selection.
  const removeBreadcrumb = useCallback(
    (index: number) => {
      setNavigationPath(selectedPath.slice(0, index));
    },
    [selectedPath]
  );

  const resetDrawerNavigation = useCallback(() => {
    setNavigationPath(null);
  }, []);

  /*
   * Keep the leading-quiz fields mounted to retain their answers independently
   * of Primary Industry. Only their visibility depends on the primary selection.
   */
  const hasPrimarySelection = selectedValue.length > 0;

  const accountSelection = selectedValue.join(',');
  const accountCurrencyFields = useMemo<Array<KeyWithAnyModel>>(() => {
    if (fieldName !== FIELD_NAME.TYPE_OF_ACCOUNT || !handleCallback || !handleFieldDispatch) {
      return [];
    }

    const accounts = accountSelection.split(',').filter(Boolean);
    const currencyNames = [
      FIELD_NAME.BASE_CURRENCY,
      FIELD_NAME.FCY_CURRENCIES,
      FIELD_NAME.TYPE_OF_TASC_AND_GBG_ACCOUNT,
      FIELD_NAME.CHEQUEBOOK,
    ];
    const hasTascGbg = accounts.includes(APP_CONSTANTS.ACCOUNT_TYPES.TASC_GBG);
    const fieldVisibility: Record<string, boolean> = {
      [FIELD_NAME.BASE_CURRENCY]: accounts.some(
        (account) => account !== APP_CONSTANTS.ACCOUNT_TYPES.FOREIGN_CURRENCY
      ),
      [FIELD_NAME.FCY_CURRENCIES]: accounts.includes(APP_CONSTANTS.ACCOUNT_TYPES.FOREIGN_CURRENCY),
      [FIELD_NAME.TYPE_OF_TASC_AND_GBG_ACCOUNT]: hasTascGbg,
      [FIELD_NAME.CHEQUEBOOK]: accounts.length > 0,
    };
    const visibleCurrencies = currencyNames.filter((fieldName) => fieldVisibility[fieldName]);
    const configuredFields = formsSelector[currentStages];
    const currencyFields = configuredFields.filter((field: KeyWithAnyModel) =>
      currencyNames.includes(field.fieldName)
    );

    const baseAccounts = accounts.filter(
      (account) => account !== APP_CONSTANTS.ACCOUNT_TYPES.FOREIGN_CURRENCY
    );
    const accountNames = baseAccounts
      .map(
        (account) => lovItems.find((item) => item.codeValue === account)?.codeDesc.split('\n')[0]
      )
      .join(', ');

    const fields = getFields(
      currencyFields,
      visibleCurrencies,
      currencyNames.filter((currency) => !visibleCurrencies.includes(currency)),
      currentStages
    )(dispatch) as KeyWithAnyModel[];

    return fields.map((field) =>
      field.fieldName === FIELD_NAME.BASE_CURRENCY
        ? {
            ...field,
            wrapLabel: baseAccounts.length > 1,
            label_name: field.label_name
              .replace(
                '{accountName}',
                `<span class="checkbox__account-name">${accountNames}</span>`
              )
              .replace('{accountNoun}', baseAccounts.length > 1 ? 'accounts' : 'account'),
          }
        : { ...field }
    );
  }, [
    fieldName,
    accountSelection,
    lovItems,
    formsSelector,
    currentStages,
    dispatch,
    handleCallback,
    handleFieldDispatch,
  ]);

  const conditionalFields = useMemo<Array<KeyWithAnyModel>>(() => {
    if (fieldName !== FIELD_NAME.PRIMARY_INDUSTRY || !handleCallback || !handleFieldDispatch) {
      return [];
    }

    const fields = [FIELD_NAME.NATURE_OF_BUSINESS, FIELD_NAME.SECONDARY_INDUSTRY];

    return getFields(
      formsSelector[currentStages],
      fields,
      [],
      currentStages
    )(dispatch) as KeyWithAnyModel[];
  }, [fieldName, formsSelector, currentStages, dispatch, handleCallback, handleFieldDispatch]);

  // Expanded Secondary Industry uses its own row; the other fields stay below the select.
  const renderIndustryFields = (fieldNames: string[]) =>
    conditionalFields
      .filter((field: KeyWithAnyModel) => fieldNames.includes(field.fieldName))
      .map((field: KeyWithAnyModel) => (
        <div
          key={field.fieldName}
          className={`selection__industry-field${hasPrimarySelection ? '' : ' selection__industry-field--hidden'}`}
        >
          {renderComponent(field, handleCallback!, handleFieldDispatch!)}
        </div>
      ));

  const showAddSecondaryIndustry =
    fieldName === FIELD_NAME.SECONDARY_INDUSTRY && !showSecondaryIndustry;

  /* Nature of Business renders directly beneath Primary Industry once a value is chosen, so the gap between them is tightened */
  const isNatureOfBusinessVisible =
    hasPrimarySelection &&
    conditionalFields.some((section) => section.fieldName === FIELD_NAME.NATURE_OF_BUSINESS);

  const selectClassName = `${error ? 'search-error' : ''} ${
    isDrillDownField ? 'selection--drilldown' : ''
  }`.trim();

  const getSelectInteractionProps = () => {
    if (isDrillDownField) {
      return {
        onOpen: resetDrawerNavigation,
        onClose: resetDrawerNavigation,
        drawerProps: { drawerClassName: 'selection--drilldown' },
        drawerContent: (onClose: () => void) => (
          <SelectionDrilldownDrawer
            selectedPath={selectedPath}
            options={regionOptions}
            labelName={labelName}
            onRemoveBreadcrumb={removeBreadcrumb}
            onSelect={handleDrilldownSelect}
            onClose={onClose}
          />
        ),
      };
    }

    return {
      onChange: changeHandler,
      ...(fieldName === FIELD_NAME.FCY_CURRENCIES
        ? { drawerProps: { drawerClassName: 'selection--currency-drawer' } }
        : {}),
    };
  };

  return (
    <>
      {showAddSecondaryIndustry && (
        <>
          <div className="selection selection--stacked-link">
            <button
              type="button"
              className="add-secondary-industry-link"
              onClick={() => dispatch(stagesAction.updateSecondaryIndustry(true))}
            >
              <Plus /> {BUSINESS.ADD_SECONDARY_INDUSTRY}
            </button>
          </div>
        </>
      )}
      {!showAddSecondaryIndustry && (
        <>
          <div
            className={`selection${isNatureOfBusinessVisible ? ' selection--tight-bottom' : ''}${accountCurrencyFields.length > 0 ? ' selection--account-currencies' : ''}`}
          >
            <div
              className={
                fieldName !== FIELD_NAME.COUNTRIES_OUT_OF_IN
                  ? 'selection-container'
                  : 'selection-container selection-container-vertical'
              }
            >
              {fieldName !== 'countryOfResidence' &&
                fieldName !== 'nationality' &&
                fieldName !== 'applicantType' && (
                  <>
                    <Label htmlFor={fieldName}>{labelName}</Label>
                  </>
                )}
              <div className="selection-right-content">
                <Select
                  mode={
                    fieldName === FIELD_NAME.TYPE_OF_ACCOUNT ||
                    fieldName === FIELD_NAME.FCY_CURRENCIES ||
                    fieldName === FIELD_NAME.COUNTRIES_OUT_OF_IN
                      ? 'multiple'
                      : 'single'
                  }
                  options={regionOptions}
                  placeholder={placeholder}
                  drawerTitle={drawer_title}
                  displayMode="both"
                  confirmLabel="Done"
                  value={selectedValue}
                  className={`${selectClassName}${fieldName === FIELD_NAME.FCY_CURRENCIES ? ' selection--currency-select' : ''}`}
                  showOptionArrow={regionOptions.some((option) => option.showArrow)}
                  selectedItemClipProps={{
                    showRemove: true,
                    className: 'compact-clip',
                    style: {
                      marginRight: '24px',
                      marginBottom: '10px',
                    },
                  }}
                  {...getSelectInteractionProps()}
                />
                {error && (
                  <>
                    <div className="error-msg">{error}</div>
                  </>
                )}
                {renderIndustryFields([FIELD_NAME.NATURE_OF_BUSINESS])}
                {!showSecondaryIndustry && (
                  <>{renderIndustryFields([FIELD_NAME.SECONDARY_INDUSTRY])}</>
                )}
              </div>
              {!excludeFromFormData && (
                <>
                  <input type="hidden" name={fieldName} value={selectedValue.join(',')} />
                </>
              )}
            </div>
            {/* Expanded Secondary Industry aligns as its own label/field row. */}
            {showSecondaryIndustry && <>{renderIndustryFields([FIELD_NAME.SECONDARY_INDUSTRY])}</>}
            {accountCurrencyFields.map((field) =>
              renderComponent(field, handleCallback!, handleFieldDispatch!)
            )}
          </div>
        </>
      )}
    </>
  );
};

export default Selection;
