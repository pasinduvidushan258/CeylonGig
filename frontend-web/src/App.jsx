import AppRoutes from './routes/AppRoutes';
import { NotificationProvider } from './context/NotificationContext';

export default function App() {
  return  (
    <NotificationProvider>
      <AppRoutes />
    </NotificationProvider>
  );
}