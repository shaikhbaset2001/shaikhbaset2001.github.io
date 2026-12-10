/// <reference types="vite/client" />

declare module 'virtual:site-content' {
  const content: import('./types/site').SiteContent;
  export default content;
}
