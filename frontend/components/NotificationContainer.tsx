'use client';

import { useNotification } from '@/contexts/NotificationContext';
import Alert from './Alert';

const NotificationContainer = () => {
    const { notifications } = useNotification();

    return (
        <div className="fixed top-20 right-6 z-50 space-y-3">
            {notifications.map((notification) => (
                <Alert
                    key={notification.id}
                    type={notification.type}
                    message={notification.message}
                />
            ))}
        </div>
    );
};

export default NotificationContainer;
