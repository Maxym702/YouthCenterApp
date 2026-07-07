import { dirname, join } from 'path';

const dejaVuSansPackageRoot = dirname(require.resolve('dejavu-fonts-ttf/package.json'));

export const CYRILLIC_FONT_REGULAR = join(dejaVuSansPackageRoot, 'ttf', 'DejaVuSans.ttf');
export const CYRILLIC_FONT_BOLD = join(dejaVuSansPackageRoot, 'ttf', 'DejaVuSans-Bold.ttf');
