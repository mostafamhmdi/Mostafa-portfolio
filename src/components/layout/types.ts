export type PaletteGroup = 'sections' | 'actions' | 'projects' | 'datasets' | 'blog';

export type PaletteAction = 'toggle-theme' | 'switch-language' | 'copy-email' | 'external';

export type PaletteIcon =
  | 'section'
  | 'project'
  | 'dataset'
  | 'model'
  | 'blog'
  | 'theme'
  | 'language'
  | 'email'
  | 'github'
  | 'huggingface'
  | 'linkedin';

/** A single serializable entry in the build-time command palette index. */
export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle?: string;
  meta?: string;
  keywords?: string;
  href?: string;
  action?: PaletteAction;
  icon?: PaletteIcon;
}
