const BUTTON_DEFAULTS = {
  variant: "lightPrimary",
  size: "small",
  layout: "center",
  radius: "default",
  isDisabled: false,
  isLoading: false
};
const CURVED_BUTTON_DEFAULTS = {
  variant: "lightPrimary",
  radius: "asymCorner",
  isLoading: false,
  isDisabled: false,
  iconColor: "#0B3A65",
  size: "large",
  layout: "start",
  percentage: 0
};
const PILL_BUTTON_DEFAULTS = {
  isFullWidth: false,
  percentage: 0
};

export { BUTTON_DEFAULTS, CURVED_BUTTON_DEFAULTS, PILL_BUTTON_DEFAULTS };
