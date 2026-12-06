import { OptionList, OptionListItem } from 'sc-nitro-ui-web';
import { X } from 'sc-nitro-icons';
import type { LovInputValModel } from '../../model/common-model';

export type NestedLovItem = LovInputValModel & { nestedFields?: NestedLovItem[] };

interface DrilldownOption extends NestedLovItem {
  id: string;
  label: string;
  subLabel: string;
  checked: boolean;
  showArrow: boolean;
}

interface SelectionDrilldownDrawerProps {
  selectedPath: NestedLovItem[];
  options: DrilldownOption[];
  labelName?: string;
  onRemoveBreadcrumb: (index: number) => void;
  onSelect: (item: NestedLovItem, onClose: () => void) => void;
  onClose: () => void;
}

const SelectionDrilldownDrawer = ({
  selectedPath,
  options,
  labelName,
  onRemoveBreadcrumb,
  onSelect,
  onClose,
}: SelectionDrilldownDrawerProps) => {
  // Show every selected branch immediately; only the finalized leaf is excluded.
  const breadcrumbPath = selectedPath.filter((node: NestedLovItem) => node.nestedFields?.length);

  return (
    <div className="selection-drilldown-drawer">
      {breadcrumbPath.length > 0 && (
        <div className="selection-drilldown-drawer__breadcrumbs">
          {breadcrumbPath.map((node, index) => {
            const [title] = node.codeDesc.split('\n');
            return (
              <span key={node.codeValue} className="selection-drilldown-drawer__crumb">
                {title}
                <button
                  type="button"
                  aria-label={`Remove ${title}`}
                  className="selection-drilldown-drawer__crumb-remove"
                  onClick={() => onRemoveBreadcrumb(index)}
                >
                  <X className="selection-drilldown-drawer__crumb-remove-icon" />
                </button>
              </span>
            );
          })}
        </div>
      )}
      <OptionList role="listbox" aria-label={labelName}>
        {options.map((option) => (
          <OptionListItem
            key={option.id}
            label={option.label}
            subLabel={option.subLabel}
            selected={option.checked}
            showArrow={option.showArrow}
            onClick={() => onSelect(option, onClose)}
          />
        ))}
      </OptionList>
    </div>
  );
};

export default SelectionDrilldownDrawer;
