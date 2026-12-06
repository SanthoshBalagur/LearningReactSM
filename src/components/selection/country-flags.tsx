import type { ComponentType } from 'react';
import {
  AustraliaRectangle,
  CanadaRectangle,
  ChinaRectangle,
  EuroRectangle,
  HongKongRectangle,
  IndiaRectangle,
  JapanRectangle,
  UKRectangle,
  USRectangle,
} from 'sc-nitro-icons';

const countryFlags: Record<string, ComponentType> = {
  INR: IndiaRectangle,
  USD: USRectangle,
  EUR: EuroRectangle,
  EURO: EuroRectangle,
  GBP: UKRectangle,
  AUD: AustraliaRectangle,
  CAD: CanadaRectangle,
  HKD: HongKongRectangle,
  JPY: JapanRectangle,
  RMB: ChinaRectangle,
};

const CountryFlags = ({ currency }: { currency: string }) => {
  const Flag = countryFlags[currency.toUpperCase()];
  return Flag ? (
    <span
      className="country-flags"
      aria-hidden="true"
      style={{ display: 'inline-flex', width: 24, height: 16, flexShrink: 0, alignItems: 'center' }}
    >
      <Flag />
    </span>
  ) : null;
};

export default CountryFlags;
