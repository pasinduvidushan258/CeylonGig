import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { createStompClient } from '../api/websocketClient';
import { notificationApi } from '../features/workspace/services/notificationApi';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stompClient, setStompClient] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const clientRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    if (!localStorage.getItem('accessToken')) return;
    try {
      const [pageData, count] = await Promise.all([
        notificationApi.getMyNotifications(0, 15),
        notificationApi.getUnreadCount(),
      ]);
      setNotifications(pageData?.content || []);
      setUnreadCount(count);
    } catch {
      // Ignore transient errors if chat-service is offline
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      setStompClient(null);
      setWsConnected(false);
      return;
    }

    loadNotifications();

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const client = createStompClient(
      token,
      (connectedClient) => {
        setWsConnected(true);
        setStompClient(connectedClient);

        connectedClient.subscribe('/user/queue/notifications', (frame) => {
          try {
            const incoming = JSON.parse(frame.body);
            setNotifications((prev) => [incoming, ...prev]);
            setUnreadCount((prev) => prev + 1);
          } catch (err) {
            console.error('Failed to parse notification:', err);
          }
        });
      },
      () => setWsConnected(false)
    );

    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
      setStompClient(null);
      setWsConnected(false);
    };
  }, [isAuthenticated, loadNotifications]);

  const markAsRead = async (notificationId) => {
    await notificationApi.markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    await notificationApi.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        stompClient,
        wsConnected,
        refreshNotifications: loadNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationContext);