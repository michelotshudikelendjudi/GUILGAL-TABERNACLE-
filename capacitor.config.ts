import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.guilgaltabernacle.app',
  appName: 'GUILGAL TABERNACLE',
  webDir: 'dist',
  backgroundColor: '#120B0F',
  server: {
    androidScheme: 'https'
  },
  android: {
    backgroundColor: '#120B0F',
    allowMixedContent: false
  }
};

export default config;
