export interface SocialProfile {
  icon: string;
  url: string;
  label?: string;
}

export interface Organization {
  name: string;
  url?: string;
}

export interface ActionButton {
  text: string;
  url: string;
}

export interface EducationItem {
  area: string;
  institution: string;
  date_start: string;
  date_end?: string;
  summary?: string;
  button?: ActionButton;
}

export interface WorkItem {
  position: string;
  company_name: string;
  company_url?: string;
  company_logo?: string;
  date_start: string;
  date_end?: string;
  summary?: string;
}

export interface SkillItem {
  name: string;
  description?: string;
  percent: number;
  icon?: string;
}

export interface SkillGroup {
  name: string;
  color?: string;
  color_border?: string;
  items: SkillItem[];
}

export interface LanguageItem {
  name: string;
  percent: number;
}

export interface AwardItem {
  title: string;
  url?: string;
  certificate_url?: string;
  date: string;
  awarder: string;
  icon?: string;
  summary?: string;
}

export interface AuthorData {
  title: string;
  name_pronunciation?: string;
  first_name?: string;
  last_name?: string;
  pronouns?: string;
  status?: {
    icon?: string;
  };
  superuser?: boolean;
  role?: string;
  organizations?: Organization[];
  profiles?: SocialProfile[];
  education?: EducationItem[];
  work?: WorkItem[];
  skills?: SkillGroup[];
  languages?: LanguageItem[];
  awards?: AwardItem[];
}

export interface HomeSection {
  block: string;
  content?: {
    title?: string;
    username?: string;
    button?: ActionButton;
  };
  design?: {
    banner?: {
      filename?: string;
    };
    biography?: {
      style?: string;
    };
    avatar?: {
      size?: 'small' | 'medium' | 'large' | 'xl' | 'xxl';
      shape?: 'circle' | 'square' | 'rounded';
    };
    date_format?: string;
    is_education_first?: boolean;
  };
}

export interface HomeFrontmatter {
  title?: string;
  date?: string;
  type?: string;
  design?: {
    spacing?: string;
  };
  sections?: HomeSection[];
}

export interface SiteParams {
  appearance?: {
    mode?: 'system' | 'light' | 'dark';
    color?: string;
  };
  header?: {
    navbar?: {
      enable?: boolean;
      block?: string;
    };
  };
  footer?: {
    copyright?: {
      notice?: string;
      license?: {
        enable?: boolean;
        allow_derivatives?: boolean;
        share_alike?: boolean;
        allow_commercial?: boolean;
      };
    };
  };
  locale?: {
    date_format?: string;
    time_format?: string;
  };
}

export interface SiteContent {
  hugo: {
    title?: string;
    baseURL?: string;
    [key: string]: unknown;
  };
  params: SiteParams;
  menus: Record<string, unknown>;
  home: {
    data: HomeFrontmatter;
    content: string;
  };
  author: {
    data: AuthorData;
    content: string;
  };
}
