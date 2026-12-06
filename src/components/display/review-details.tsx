import type { Key, ReactNode } from 'react';
import type { KeyWithAnyModel } from '../../model/common-model';

export interface ReviewDetailRow {
  key: Key;
  record: KeyWithAnyModel;
  heading?: string;
}

interface ReviewDetailsProps {
  rows: ReviewDetailRow[];
  className: string;
  renderFields: (record: KeyWithAnyModel) => ReactNode;
}

const ReviewDetails = ({ rows, className, renderFields }: ReviewDetailsProps) => (
  <>
    {rows.map(({ key, record, heading }) => (
      <div className={className} key={key}>
        {heading && <div className="label">{heading}</div>}
        {renderFields(record)}
      </div>
    ))}
  </>
);

export default ReviewDetails;
