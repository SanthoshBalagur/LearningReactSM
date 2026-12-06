import './declaration.scss';
import type { KeyWithAnyModel } from '../../model/common-model';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';
const Declaration = (props: KeyWithAnyModel) => {
  const { data } = props;

  const { fieldName, Tnc_notes1, Tnc_notes2, Tnc_notes3, Tnc_notes4, Tnc_notes5 } = data;
  return (
    <div className="tnc">
      {fieldName === FIELD_NAME.TNC_NOTES && (
        <div className="tnc_content">
          <div>{Tnc_notes1}</div>
          <div>{Tnc_notes2}</div>
          <div>{Tnc_notes3}</div>
          <div>{Tnc_notes4}</div>
          <div>{Tnc_notes5}</div>
        </div>
      )}
    </div>
  );
};

export default Declaration;
