declare module '@vitejs/plugin-react' {
  import type { Plugin } from 'vite';
  const react: (options?: any) => Plugin;
  export default react;
}
