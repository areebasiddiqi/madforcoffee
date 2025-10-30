// Capacitor type declarations
declare global {
  interface Window {
    Capacitor?: {
      getPlatform: () => 'ios' | 'android' | 'web';
      isNativePlatform: () => boolean;
    };
  }
}

export {};
