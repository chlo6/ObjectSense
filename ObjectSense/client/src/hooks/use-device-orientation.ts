import { useState, useEffect } from 'react';

export interface DeviceOrientationData {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  absolute: boolean;
}

export function useDeviceOrientation() {
  const [orientation, setOrientation] = useState<DeviceOrientationData>({
    alpha: null,
    beta: null,
    gamma: null,
    absolute: false,
  });
  const [isSupported, setIsSupported] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setIsSupported(true);
    }
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    setPermissionError(null);
    
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        const granted = permission === 'granted';
        setPermissionGranted(granted);
        
        if (!granted) {
          setPermissionError('Permission denied. Please allow device orientation access in your browser settings.');
        }
        
        return granted;
      } catch (error) {
        const errorMessage = 'Failed to request device orientation permission. Please try again.';
        setPermissionError(errorMessage);
        console.error('Error requesting device orientation permission:', error);
        return false;
      }
    } else {
      // For browsers that don't require permission (Android Chrome, etc.)
      setPermissionGranted(true);
      return true;
    }
  };

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      setOrientation({
        alpha: event.alpha,
        beta: event.beta,
        gamma: event.gamma,
        absolute: event.absolute,
      });
    };

    if (isSupported && permissionGranted) {
      window.addEventListener('deviceorientation', handleOrientation);
      return () => {
        window.removeEventListener('deviceorientation', handleOrientation);
      };
    }
  }, [isSupported, permissionGranted]);

  return {
    orientation,
    isSupported,
    permissionGranted,
    permissionError,
    requestPermission,
  };
}
