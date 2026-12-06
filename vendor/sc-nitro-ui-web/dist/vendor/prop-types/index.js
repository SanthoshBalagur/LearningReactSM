import { __module as propTypes } from '../../_virtual/index5.js';
import { __require as requireFactoryWithThrowingShims } from './factoryWithThrowingShims.js';

var hasRequiredPropTypes;

function requirePropTypes() {
	if (hasRequiredPropTypes) return propTypes.exports;
	hasRequiredPropTypes = 1;
	propTypes.exports = requireFactoryWithThrowingShims()();
	return propTypes.exports;
}

export { requirePropTypes as __require };
