import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';
import { DayPicker } from '@daypicker/react';
import { DATE_FORMAT, DATE_PICKER } from '../../assets/lang/en/json/constants.json';
import '@daypicker/react/style.css';
import './date-picker.scss';
import { CalendarBlank } from 'sc-nitro-icons';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import React from 'react';
import { useSelector } from 'react-redux';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function onlyDigits(value: string, maxLength: number): string {
  return value.replace(/\D/g, '').slice(0, maxLength);
}

function getDaysInMonth(year: number, month: number): number {
  // month is 1-based here.
  return new Date(year, month, 0).getDate();
}

function clampDateParts(
  day: string,
  month: string,
  year: string
): {
  day: number | undefined;
  month: number | undefined;
  year: number | undefined;
} {
  let safeYear: number | undefined;
  if (year && year.length === 4) {
    safeYear = Number(year);
  }

  let safeMonth: number | undefined;
  if (month && Number(month) >= 1 && Number(month) <= 12) {
    safeMonth = Number(month);
  }

  let maxDay: number | undefined;
  if (safeYear && safeMonth) {
    maxDay = getDaysInMonth(safeYear, safeMonth);
  }

  let safeDay: number | undefined;
  if (day && Number(day) >= 1 && maxDay) {
    safeDay = Math.min(Number(day), maxDay);
  }

  return {
    day: safeDay,
    month: safeMonth,
    year: safeYear,
  };
}

function buildPreviewDate(day: string, month: string, year: string): Date | undefined {
  const parts = clampDateParts(day, month, year);
  if (parts.year && parts.month && parts.day) {
    return new Date(parts.year, parts.month - 1, parts.day);
  }
  return undefined;
}

function isCompleteValidDate(day: string, month: string, year: string): boolean {
  if (!day || !month || year.length !== 4) return false;

  const dayNumber = Number(day);
  const monthNumber = Number(month);
  const yearNumber = Number(year);

  if (monthNumber < 1 || monthNumber > 12) return false;

  const maxDayInMonth = getDaysInMonth(yearNumber, monthNumber);
  return dayNumber >= 1 && dayNumber <= maxDayInMonth;
}

type DatePickerProps = {
  errorInfo: boolean;
  data: KeyWithAnyModel;
  userSelection: (field: string, res: string) => void;
  activeDirector?: LovInputValModel;
};

const DatePicker = React.memo(
  ({ errorInfo, data, userSelection, activeDirector }: DatePickerProps) => {
    const { fieldName } = data;
    const [day, setDay] = useState('');
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [navigatedMonth, setNavigatedMonth] = useState<Date | undefined>(undefined);
    const [isMonthNavigated, setIsMonthNavigated] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
    const stagesSelector = useSelector((state: StoreModel) => state.stages.stages);
    const applicantFormValuesSelector = useSelector(
      (state: StoreModel) => state.stages.applicantFormValues
    );

    const dayInputRef = useRef<HTMLInputElement | null>(null);
    const monthInputRef = useRef<HTMLInputElement | null>(null);
    const yearInputRef = useRef<HTMLInputElement | null>(null);
    const pickerContainerRef = useRef<HTMLDivElement | null>(null);

    const [error, setError] = useState<string>('');

    const previewDate = useMemo(() => {
      if (!day && !month && !year) return undefined;
      return buildPreviewDate(day, month, year);
    }, [day, month, year]);

    const hasDateParts = Boolean(day || month || year);
    const displayedMonth = useMemo(() => {
      if (!isMonthNavigated && hasDateParts && previewDate) {
        return previewDate;
      }

      return navigatedMonth;
    }, [hasDateParts, isMonthNavigated, navigatedMonth, previewDate]);

    const displayedSelectedDate = useMemo(
      () => (hasDateParts ? previewDate : selectedDate),
      [hasDateParts, previewDate, selectedDate]
    );

    useEffect(() => {
      const identifyApplicantInfo = stagesSelector['applicants'][currentStage];
      let applicantInfo = '';
      if (applicantFormValuesSelector?.length > 0) {
        const fIndex = applicantFormValuesSelector?.findIndex(
          (item: KeyWithAnyModel) => item.applicantNo === activeDirector?.applicantNo
        );
        if (applicantFormValuesSelector?.length > 0 && fIndex > -1) {
          const isValueExits = applicantFormValuesSelector?.[fIndex]['dob'];
          applicantInfo = isValueExits.split('-') ?? '';
        }
      }

      if (
        identifyApplicantInfo &&
        Object.keys(identifyApplicantInfo).length > 0 &&
        activeDirector &&
        activeDirector.applicantNo
      ) {
        applicantInfo =
          identifyApplicantInfo?.['applicant_' + activeDirector?.applicantNo]?.['dob'].split('-');
      }
      if (applicantInfo) {
        setDay(applicantInfo[0] || '');
        setMonth(applicantInfo[1] || '');
        setYear(applicantInfo[2] || '');
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stagesSelector]);

    useEffect(() => {
      if (errorInfo) {
        setError('provide your DOB');
      }
    }, [errorInfo]);

    useEffect(() => {
      if (displayedSelectedDate) {
        const formattedDate = `${String(displayedSelectedDate.getDate()).padStart(2, '0')}-${String(displayedSelectedDate.getMonth() + 1).padStart(2, '0')}-${displayedSelectedDate.getFullYear()}`;
        userSelection(fieldName, formattedDate);
        setError('');
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [displayedSelectedDate]);

    useEffect(() => {
      function handleClickOutside(event: globalThis.MouseEvent): void {
        if (
          pickerContainerRef.current &&
          !pickerContainerRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      }

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleDayChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
      let value = onlyDigits(event.target.value, 2);

      if (Number(value) > 31) {
        value = '31';
      }

      setDay(value);
      setIsMonthNavigated(false);
      setIsOpen(true);

      // Auto jump:
      // 4-9 cannot be the first digit of a valid 2-digit day start.
      // Example: user types "4", treat it as day 4 and jump to month.
      if (value.length === 2 || Number(value) > 3) {
        monthInputRef.current?.focus();
      }
    }, []);

    const handleMonthInputChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>): void => {
        let value = onlyDigits(event.target.value, 2);

        if (Number(value) > 12) {
          value = '12';
        }

        setMonth(value);
        const result = buildPreviewDate(day, value, year);
        if (result) {
          setNavigatedMonth(result);
        }
        setIsMonthNavigated(false);
        setIsOpen(true);

        // Auto jump:
        // 2-9 cannot be the first digit of a valid 2-digit month start.
        // Example: user types "8", treat it as August and jump to year.
        if (value.length === 2 || Number(value) > 1) {
          yearInputRef.current?.focus();
        }
      },
      [day, year]
    );

    const handleYearChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
      const value = onlyDigits(event.target.value, 4);

      setYear(value);
      setIsMonthNavigated(false);
      setIsOpen(true);
    }, []);

    const handleDayKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === 'ArrowRight') {
        monthInputRef.current?.focus();
      }
    }, []);

    const handleMonthKeyDown = useCallback(
      (event: KeyboardEvent<HTMLInputElement>): void => {
        if (event.key === 'Backspace' && !month) {
          dayInputRef.current?.focus();
        }

        if (event.key === 'ArrowLeft') {
          dayInputRef.current?.focus();
        }

        if (event.key === 'ArrowRight') {
          yearInputRef.current?.focus();
        }
      },
      [month]
    );

    const handleYearKeyDown = useCallback(
      (event: KeyboardEvent<HTMLInputElement>): void => {
        if (event.key === 'Backspace' && !year) {
          monthInputRef.current?.focus();
        }

        if (event.key === 'ArrowLeft') {
          monthInputRef.current?.focus();
        }
      },
      [year]
    );

    const handleSelect = useCallback((date: Date | undefined): void => {
      if (!date) return;

      setSelectedDate(date);
      setNavigatedMonth(date);
      setIsMonthNavigated(false);

      setDay(pad2(date.getDate()));
      setMonth(pad2(date.getMonth() + 1));
      setYear(String(date.getFullYear()));

      setIsOpen(false);
    }, []);

    const handleBlurValidation = useCallback(
      (event: FocusEvent<HTMLInputElement>): void => {
        // Read the currently blurred field value directly to avoid stale state during auto-focus jumps.
        const fieldName = event.currentTarget.name;

        const latestDay = fieldName === 'day' ? onlyDigits(event.currentTarget.value, 2) : day;
        const latestMonth =
          fieldName === 'month' ? onlyDigits(event.currentTarget.value, 2) : month;
        const latestYear = fieldName === 'year' ? onlyDigits(event.currentTarget.value, 4) : year;

        const normalizedDay =
          latestDay.length === 1 && Number(latestDay) >= 1 ? pad2(Number(latestDay)) : latestDay;
        const normalizedMonth =
          latestMonth.length === 1 && Number(latestMonth) >= 1
            ? pad2(Number(latestMonth))
            : latestMonth;

        if (normalizedDay !== day) {
          setDay(normalizedDay);
        }

        if (normalizedMonth !== month) {
          setMonth(normalizedMonth);
        }

        if (!normalizedDay && !normalizedMonth && !latestYear) return;

        if (isCompleteValidDate(normalizedDay, normalizedMonth, latestYear)) {
          const validDate = new Date(
            Number(latestYear),
            Number(normalizedMonth) - 1,
            Number(normalizedDay)
          );

          setSelectedDate(validDate);
          setNavigatedMonth(validDate);
          setIsMonthNavigated(false);
          return;
        }

        // If the date is partial, keep the preview behavior.
        // If the date is complete but invalid, clamp safely.
        const fixedDate = buildPreviewDate(normalizedDay, normalizedMonth, latestYear);
        if (fixedDate) {
          setSelectedDate(fixedDate);
          setNavigatedMonth(fixedDate);
          setIsMonthNavigated(false);

          setDay(pad2(fixedDate.getDate()));
          setMonth(pad2(fixedDate.getMonth() + 1));
          setYear(String(fixedDate.getFullYear()));
        }
      },
      [day, month, year]
    );

    const handleInputFocus = useCallback((): void => {
      setIsOpen(true);
    }, []);

    const handleCalendarButtonClick = useCallback(
      (event: ReactMouseEvent<HTMLButtonElement>): void => {
        event.preventDefault();
        setIsOpen((previousValue) => !previousValue);
      },
      []
    );

    const formatWeekdayName = useCallback((date: Date): string => {
      return date.toLocaleDateString(DATE_FORMAT.LANGUAGE, { weekday: 'short' });
    }, []);

    const dayPickerFormatters = useMemo(() => ({ formatWeekdayName }), [formatWeekdayName]);

    const handleCalendarMonthChange = useCallback((nextMonth: Date): void => {
      setNavigatedMonth(nextMonth);
      setIsMonthNavigated(true);
    }, []);

    return (
      <>
        <div className="smart-date-picker" ref={pickerContainerRef}>
          <label htmlFor="dob">Date of Birth</label>
          <div className="segmented-date-input-wrapper">
            <div className="segmented-date-input">
              <input
                name="day"
                ref={dayInputRef}
                value={day}
                onChange={handleDayChange}
                onKeyDown={handleDayKeyDown}
                onBlur={handleBlurValidation}
                onFocus={handleInputFocus}
                placeholder={DATE_PICKER.PLACEHOLDER_DAY}
                inputMode="numeric"
                className="date-segment day-segment"
                aria-label={DATE_PICKER.ARIA_LABEL_DAY}
              />

              <input
                name="month"
                ref={monthInputRef}
                value={month}
                onChange={handleMonthInputChange}
                onKeyDown={handleMonthKeyDown}
                onBlur={handleBlurValidation}
                onFocus={handleInputFocus}
                placeholder={DATE_PICKER.PLACEHOLDER_MONTH}
                inputMode="numeric"
                className="date-segment month-segment"
                aria-label={DATE_PICKER.ARIA_LABEL_MONTH}
              />

              <input
                name="year"
                ref={yearInputRef}
                value={year}
                onChange={handleYearChange}
                onKeyDown={handleYearKeyDown}
                onBlur={handleBlurValidation}
                onFocus={handleInputFocus}
                placeholder={DATE_PICKER.PLACEHOLDER_YEAR}
                inputMode="numeric"
                className="date-segment year-segment"
                aria-label={DATE_PICKER.ARIA_LABEL_YEAR}
              />

              <button
                type="button"
                className="calendar-button"
                onClick={handleCalendarButtonClick}
                aria-label={DATE_PICKER.ARIA_LABEL_OPEN_CALENDAR}
              >
                <CalendarBlank className="icon-size" />
              </button>
            </div>
          </div>

          {isOpen && (
            <div className="calendar-popover">
              <DayPicker
                mode="single"
                startMonth={new Date(1000, 6)}
                endMonth={new Date(3025, 9)}
                selected={displayedSelectedDate}
                onSelect={handleSelect}
                month={displayedMonth}
                onMonthChange={handleCalendarMonthChange}
                formatters={dayPickerFormatters}
                showOutsideDays={false}
                captionLayout="dropdown-years"
              />
            </div>
          )}
        </div>
        {error && <div className="error-message">{error}</div>}
      </>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
