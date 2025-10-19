import { useEffect, useRef, useState, useCallback } from 'react';

export type VibrationSide = 'left' | 'right' | 'both' | 'stop';

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

interface UseWebSocketOptions {
  deviceId?: string;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: string) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { deviceId = 'default', onConnected, onDisconnected, onError } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    // Determine WebSocket URL based on current location
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    console.log('Connecting to WebSocket:', wsUrl);

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);

      // Register as controller with deviceId
      const registrationMessage = {
        type: 'register',
        deviceType: 'controller',
        deviceId,
      };
      ws.send(JSON.stringify(registrationMessage));
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        console.log('WebSocket message received:', message);

        switch (message.type) {
          case 'connected':
            console.log('WebSocket connection confirmed');
            break;

          case 'ack':
            if (message.messageType === 'register') {
              console.log('Registration acknowledged');
              setIsRegistered(true);
              onConnected?.();
            }
            break;

          case 'error':
            console.error('WebSocket error:', message.error);
            onError?.(message.error);
            break;

          default:
            console.log('Unknown message type:', message.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      onError?.('WebSocket connection error');
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setIsRegistered(false);
      wsRef.current = null;
      onDisconnected?.();

      // Attempt to reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log('Attempting to reconnect...');
        connect();
      }, 3000);
    };
  }, [deviceId, onConnected, onDisconnected, onError]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsRegistered(false);
  }, []);

  const sendVibration = useCallback((side: VibrationSide, duration?: number) => {
    // Gate all sends until registration completes to prevent error toast spam
    if (!isRegistered) {
      console.warn('WebSocket not registered - skipping vibration command');
      return;
    }

    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket not connected - skipping vibration command');
      return;
    }

    const message = {
      type: 'vibrate',
      side,
      duration,
      deviceId, // Include deviceId for proper routing
    };

    console.log('Sending vibration command:', message);
    wsRef.current.send(JSON.stringify(message));
  }, [isRegistered, deviceId]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    isRegistered,
    sendVibration,
    connect,
    disconnect,
  };
}
