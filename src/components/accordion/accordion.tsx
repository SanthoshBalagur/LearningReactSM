import { useMemo, memo } from 'react';
import { Accordions } from 'sc-nitro-ui-web';
import renderComponent from '../renderer/renderer';
import { useAccordion } from './use-accordion';
import type { AccordionProps } from './accordion.types';
import './accordion.scss';

const Accordion = memo(({ data, handleCallback, handleFieldDispatch }: AccordionProps) => {
  const { fieldName, label_name: labelName } = data;
  const { accordionRef, lovOptions, childFields, rows, onChildDispatch } = useAccordion({
    data,
    handleCallback,
    handleFieldDispatch,
  });
  const items = useMemo(
    () =>
      lovOptions.map((option) => ({
        title: option.codeDesc,
        useContentGap: true,
        content: (
          <div>
            {childFields.map((child) => {
              const field = {
                ...child,
                value: rows.current[option.codeValue]?.[child.fieldName] ?? '',
              };
              const handleChildChange = (_name: string, value: string | number) =>
                onChildDispatch(option.codeValue, child.fieldName, value);

              return (
                <div
                  className="accordion-child-field"
                  key={`${option.codeValue}_${child.fieldName}`}
                >
                  {renderComponent(field, handleCallback, handleChildChange)}
                </div>
              );
            })}
          </div>
        ),
      })),
    [childFields, handleCallback, lovOptions, onChildDispatch, rows]
  );

  return (
    <div className="accordionWithLabel" id={fieldName}>
      <div className="accordion__header">
        <label htmlFor={fieldName}>{labelName}</label>
      </div>
      <div ref={accordionRef}>
        <Accordions allowMultiple animation items={items} />
      </div>
    </div>
  );
});

Accordion.displayName = 'Accordion';

export default Accordion;
