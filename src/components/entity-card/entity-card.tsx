import React from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import type { StoreModel } from '../../model/common-model';

import './entity-card.scss';

type CompanyDetails = {
  address?: string;
  entityNo?: string;
  name?: string;
};

/*
 * Extracts company details from staged applicant state.
 * Returns undefined when company data has not been populated.
 */
const selectCompanyDetails =
  (currentStage: number) =>
  (state: StoreModel): CompanyDetails | undefined => {
    return state.stages?.stages?.applicants?.[currentStage] as CompanyDetails | undefined;
  };

const EntityCard = React.memo(() => {
  const currentStage = useSelector((state: StoreModel) => state.stages.currentStage);
  /*
   * Selects company details from Redux with shallow comparison.
   * Avoids unnecessary rerenders when object fields are unchanged.
   */
  const value = useSelector(selectCompanyDetails(currentStage), shallowEqual);
  return (
    <>
      {value && (
        <div className="entityCard">
          <div className="name">{value.name}</div>
          <div className="entityNo">{value.entityNo}</div>
          <div className="address">{value.address}</div>
        </div>
      )}
    </>
  );
});

export default EntityCard;
