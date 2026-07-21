/**
 * Utility to notify admin about user activity
 */
export async function notifyAdmin(
  type: 'login' | 'register' | 'order', 
  userData: { 
    email: string; 
    full_name?: string; 
    provider?: string;
    orderData?: {
      orderId: string;
      total: number;
      items: any[];
      shipping: any;
    }
  }
) {
  try {
    // We run this in the background/fire-and-forget
    fetch('/api/admin/notify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type,
        user: userData,
      }),
    }).catch(err => console.error('Silent notification error:', err));
  } catch (error) {
    // Silent fail to not interrupt user flow
    console.error('Notification utility error:', error);
  }
}
