import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

export const createStompClient = (token, onConnectCallback, onDisconnectCallback) => {
  const client = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    connectHeaders: {
      Authorization: `Bearer ${token}`,
    },
    reconnectDelay: 5000,
    onConnect: () => {
      if (onConnectCallback) onConnectCallback(client);
    },
    onDisconnect: () => {
      if (onDisconnectCallback) onDisconnectCallback();
    },
    onStompError: (frame) => {
      console.error('WebSocket STOMP Error:', frame.headers?.message || frame.body);
    },
  });

  client.activate();
  return client;
};