import { useState } from 'react';
import i18n from '../i18n';
import { API_URL, serverError } from '../services/api';

const LIQPAY_CHECKOUT_URL = 'https://www.liqpay.ua/api/3/checkout';

function usePayment() {
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);

  // Отримуємо підписані дані від нашого сервера і відправляємо форму на LiqPay
  async function payWithLiqPay(orderId) {
    setIsPaying(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/liqpay`, {
        method: 'POST',
        credentials: 'include',
      });
      if (response.status === 409) {
        throw new Error(i18n.t('errors.alreadyOrdered'));
      }
      if (!response.ok) {
        throw serverError(response.status);
      }
      const { data, signature } = await response.json();

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = LIQPAY_CHECKOUT_URL;
      form.acceptCharset = 'utf-8';

      for (const [name, value] of Object.entries({ data, signature })) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err.message);
      setIsPaying(false);
    }
  }

  // Питаємо наш сервер, чи пройшов платіж у LiqPay. Повертає статус замовлення.
  async function checkPayment(orderId) {
    try {
      const response = await fetch(
        `${API_URL}/orders/${orderId}/liqpay/check`,
        { method: 'POST', credentials: 'include' },
      );
      if (!response.ok) {
        throw serverError(response.status);
      }
      const result = await response.json();
      return result.status;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }

  async function cancelOrder(orderId) {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        throw serverError(response.status);
      }
    } catch {
      setError(i18n.t('errors.cancelFailed'));
    }
  }

  return { payWithLiqPay, checkPayment, cancelOrder, isPaying, error };
}

export default usePayment;
