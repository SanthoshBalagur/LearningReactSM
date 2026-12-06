import { useEffect, useMemo, useState } from 'react';
import './tnc.scss';
import { useDispatch, useSelector } from 'react-redux';
import TncPopup from '../tnc-popup/tnc-popup';
import { stagesAction } from '../../store/stage-sclice';
import tncListData from '../../assets/lang/en/json/tnc-list.json';
import type { StoreModel, TnCModel } from '../../model/common-model';
import { ListItem } from 'sc-nitro-ui-web';
import { TNC_VALUES, Y_N_VALUES } from '../../assets/lang/en/json/constants.json';
import { fieldError } from '../../utils/fieldLevelError';

type TnCProps = {
  data: { fieldName: string; mandatory?: string };
  handleCallback: (data: { fieldName: string; mandatory?: string }, value?: string) => void;
};

export const TnC = (props: TnCProps) => {
  /**
   *
   * TnC list JSON loaded from static asset (terms grouped).
   * @returns parsed TnC JSON structure
   */
  const tncListJson = tncListData as unknown as { terms: TnCModel[][] };

  /**
   *
   * Props destructured for use within this component.
   * @param data - field metadata and flags
   * @param handleCallback - callback to notify parent of changes
   */
  const { data, handleCallback } = props;

  /**
   *
   * Field metadata (name, mandatory flag) used to read/write stage values.
   * @returns fieldName and mandatory
   */
  const { fieldName, mandatory } = data;

  /**
   *
   * Local overrides applied when user accepts/changes terms (term-id => checked).
   * Initialized as an object so updater signatures remain simple.
   * @returns map of termId -> checked
   */
  const [tncOverrides, setTncOverrides] = useState<Record<string, boolean>>({});

  /**
   *
   * Controls whether the PDF drawer/popup is open.
   * @returns boolean flag for drawer open state
   */
  const [pdfOpen, setPdfOpen] = useState(false);

  /**
   *
   * Currently active term (shown in popup) or null if none selected.
   * @returns active TnC item or null
   */
  const [activeTnc, setActiveTnc] = useState<TnCModel | null>(null);

  /**
   *
   * Redux selector for stage payload (applicants etc.).
   * @returns stages slice from store
   */
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);

  /**
   *
   * Persisted read-view value for tnc stored in redux.
   * @returns stored tnc read view string
   */
  const tncReadView = useSelector((state: StoreModel) => state.stages.tncReadView);

  /**
   *
   * Redux selector for field-level submit errors.
   * Used to show validation only after CTA submit attempt.
   */
  const fieldErrorSelector = useSelector((state: StoreModel) => state.stages.error);

  /**
   *
   * Redux dispatch for updating stages / tnc read view.
   * @returns redux dispatch function
   */
  const dispatch = useDispatch();

  /**
   *
   * Derived list built from static tnc JSON + persisted stage values (pure memoized).
   * Normalizes default checked state based on persisted values.
   * @returns array of TnCModel with `checked` applied
   */
  const derivedTncList = useMemo((): TnCModel[] => {
    if (!tncListJson?.terms?.[Number(TNC_VALUES.ZERO)]?.length) return [];
    let defaultTnc = String(tncReadView ?? '');
    if (stageSelector.applicants && stageSelector.applicants[fieldName]) {
      defaultTnc = stageSelector.applicants[fieldName];
    }
    const tnc = JSON.parse(
      JSON.stringify(tncListJson.terms[Number(TNC_VALUES.ZERO)])
    ) as TnCModel[];
    return tnc.map((item: TnCModel) => {
      item.checked = (defaultTnc || '').toString().split(',').includes(item.termId);
      return item;
    });
  }, [fieldName, stageSelector.applicants, tncListJson, tncReadView]);

  /**
   *
   * Final list exposed to UI after applying any user-driven overrides.
   * If no overrides exist returns derived list.
   * @returns array of TnCModel with overrides applied
   */
  const tncList = useMemo(() => {
    if (Object.keys(tncOverrides).length === Number(TNC_VALUES.ZERO)) return derivedTncList;
    return derivedTncList.map((item: TnCModel): TnCModel =>
      Object.prototype.hasOwnProperty.call(tncOverrides, item.termId)
        ? { ...item, checked: Boolean(tncOverrides[item.termId]) }
        : item
    );
  }, [derivedTncList, tncOverrides]);

  /**
   *
   * Boolean indicating whether all terms are accepted.
   * @returns true when all items are checked
   */
  const tncAccepted = useMemo(() => {
    return (
      tncList.length > Number(TNC_VALUES.ZERO) && tncList.every((item) => item.checked === true)
    );
  }, [tncList]);

  /**
   *
   * Error string computed from mandatory flag and submit/read state.
   * @returns error message or empty string
   */
  const error = useMemo(() => {
    if (mandatory === Y_N_VALUES.Y && !tncAccepted && fieldError(fieldErrorSelector, data)) {
      return TNC_VALUES.TNC_ERROR;
    }
    return '';
  }, [mandatory, tncAccepted, fieldErrorSelector]);

  /**
   *
   * Synchronize accepted terms back to redux and call parent callback when fully accepted.
   * Updates redux read-view and notifies parent when all checked.
   */
  useEffect(() => {
    if (tncList.length > Number(TNC_VALUES.ZERO)) {
      const hasUnchecked = tncList.some((item) => item.checked === false);
      const acceptedTncList = tncList
        .filter((item: TnCModel) => item.checked === true)
        .map((item: TnCModel) => item.termId);
      dispatch(stagesAction.updateTncReadView(acceptedTncList.toLocaleString()));
      if (!hasUnchecked) {
        handleCallback(data, acceptedTncList.toLocaleString());
      }
    }
  }, [data, dispatch, handleCallback, tncList]);

  /**
   *
   * Open popup for given item.
   * @param item - TnC item to show in popup
   */
  const handleClick = (item: TnCModel) => {
    setPdfOpen(true);
    setActiveTnc(item);
  };

  /**
   *
   * Callback from popup — store actual checked state and close popup.
   * Accepts optional item; if absent simply closes popup.
   * @param item - optional TnC item returned from popup
   */
  const onclickEvent = (item?: TnCModel) => {
    if (item) {
      setTncOverrides((prev) => ({ ...prev, [item.termId]: Boolean(item.checked) }));
    }
    setPdfOpen(false);
    setActiveTnc(null);
  };

  const renderSubtitle = (state: { className: string; text: string }) => {
    return <span className={`tnc_subtitle tnc_subtitle_${state.className}`}>{state.text}</span>;
  };

  /**
   *
   * Renders the list of terms for the UI.
   * @returns JSX elements for each list item
   */
  const renderTnCList = () => {
    return (
      <>
        {tncList &&
          tncList.map((item: TnCModel) => {
            const state = item.checked
              ? { className: 'checked', text: TNC_VALUES.READ_ACCEPT_UNDERSTOOD }
              : { className: 'pending', text: TNC_VALUES.READ_AND_ACCEPT };

            return (
              <ListItem
                className="tnc_list_item"
                key={item.termId}
                showArrow
                hideBottomBorder
                title={<span className="doc_title">{item.termName}</span>}
                subtitle={renderSubtitle(state)}
                onClick={() => handleClick(item)}
              />
            );
          })}
      </>
    );
  };

  return (
    <>
      <div className="tnc_documents_wrapper">{renderTnCList()}</div>
      {error && <span className="error-msg">{error}</span>}
      {pdfOpen && <TncPopup activeTnc={activeTnc} onclickEvent={onclickEvent} />}
    </>
  );
};

export default TnC;
