import './info.scss';

interface InfoProps {
  data: {
    label_name: string;
    fieldName?: string;
  };
}

const Info = ({ data }: InfoProps) => {
  return (
    <div className="info__text" id={data.fieldName}>
      {data.label_name}
    </div>
  );
};

export default Info;
