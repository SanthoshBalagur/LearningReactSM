import { getDefaultExportFromCjs } from './_commonjsHelpers.js';
import { __require as requireMatchmediaquery } from '../vendor/matchmediaquery/index.js';

var matchmediaqueryExports = requireMatchmediaquery();
const matchMedia = /*@__PURE__*/getDefaultExportFromCjs(matchmediaqueryExports);

export { matchMedia as default };
