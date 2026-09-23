export type NotificationType = 
  | 'booking_created'
  | 'pending_payment'
  | 'payment_success'
  | 'booking_confirmed'
  | 'booking_rejected'
  | 'booking_expired';

export interface Notification {
  id: string;
  user_id: string;
  booking_id: string | null;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
}
