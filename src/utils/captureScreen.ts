import { Platform } from 'react-native';

// Web 端用 html2canvas 思路简化：直接捕获当前 viewport 的 body
// RN 端用 react-native-view-shot
export async function captureViewAsBase64(ref: any): Promise<string | null> {
  try {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // Web: capture entire scrollable content area
      const body = document.body;
      const clone = body.cloneNode(true) as HTMLElement;
      // Remove invisible elements
      clone.querySelectorAll('[style*="display:none"], [style*="display: none"]').forEach(el => el.remove());
      const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:16px;font-family:sans-serif;background:#f8f9fa;}</style></head><body>' + clone.innerHTML + '</body></html>';
      const blob = new Blob([html], { type: 'text/html' });
      return URL.createObjectURL(blob);
    } else {
      // React Native: use ViewShot
      const ViewShot = (await import('react-native-view-shot')).default;
      // captureRef returns a local URI on native
      const uri = await ViewShot.captureRef(ref, { format: 'png', quality: 0.9, result: 'data-uri' });
      return uri;
    }
  } catch (e) {
    console.warn('Capture failed:', e);
    return null;
  }
}

// Simpler: just get a data URL from a ViewShot ref
export async function captureRefToDataURI(ref: any): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return null; // web doesn't support view-shot
    const ViewShot = (await import('react-native-view-shot')).default;
    return await ViewShot.captureRef(ref, { format: 'png', quality: 0.9, result: 'data-uri' });
  } catch (e) {
    return null;
  }
}
