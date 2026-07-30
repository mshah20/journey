import type { Dispatch, SetStateAction } from 'react';

export type NotificationState = {
  message: string;
  show: boolean;
}

export const showNotification = (
  setNotification: Dispatch<SetStateAction<NotificationState>>,
  msg: string
) => {
  setNotification({ message: msg, show: true });

  setTimeout(() => {
    setNotification((prev) => ({ ...prev, show: false }));
  }, 3000);
};   