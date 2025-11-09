import { Timestamp } from 'firebase/firestore';

export const toDate = (dateOrTimestamp: Date | Timestamp | undefined): Date | undefined => {
  if (!dateOrTimestamp) return undefined;
  
  if (dateOrTimestamp instanceof Date) {
    return dateOrTimestamp;
  }
  
  if ('toDate' in dateOrTimestamp && typeof dateOrTimestamp.toDate === 'function') {
    return dateOrTimestamp.toDate();
  }
  
  return undefined;
};

export const formatTime = (dateOrTimestamp: Date | Timestamp | undefined): string => {
  const date = toDate(dateOrTimestamp);
  if (!date) return '';
  
  return date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};
