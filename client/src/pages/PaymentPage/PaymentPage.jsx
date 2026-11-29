import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../layouts/MainLayout/MainLayout';
import FormCard from '../../components/FormCard/FormCard';
import Button from '../../components/Button/Button';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import usePayment from '../../hooks/usePayment';
import styles from './PaymentPage.module.css';

function PaymentPage() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: order, isLoading, error } = useFetch(`/orders/${orderId}`);
  const {
    payWithLiqPay,
    checkPayment,
    cancelOrder,
    isPaying,
    error: payError,
  } = usePayment();

  // Після повернення з LiqPay перевіряємо, чи платіж пройшов
  useEffect(() => {
    if (!order || order.status !== 'pending') return;
    checkPayment(order.id).then((status) => {
      if (status === 'active') {
        navigate('/account/orders');
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id]);

  if (isLoading) {
    return (
      <MainLayout>
        <p>{t('common.loading')}</p>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <p>{t('payment.notFound', { error })}</p>
      </MainLayout>
    );
  }

  if (!order.book || order.userId !== user.id || order.status !== 'pending') {
    return (
      <MainLayout>
        <p>{t('payment.unavailable')}</p>
      </MainLayout>
    );
  }

  function handlePay() {
    if (isPaying) return;
    payWithLiqPay(order.id);
  }

  async function handleCancel() {
    await cancelOrder(order.id);
    navigate(`/books/${order.bookId}`);
  }

  return (
    <MainLayout>
      <div className={styles.page}>
        <FormCard title={t('payment.title')}>
          <p className={styles.text}>
            {t('payment.book', { title: order.book.title })}
          </p>
          <p className={styles.text}>
            {t('payment.amount', { price: order.book.price })}
          </p>
          <p className={styles.note}>{t('payment.note')}</p>
          {payError && <p className={styles.error}>{payError}</p>}
          <Button onClick={handlePay}>
            {isPaying ? t('payment.processing') : t('payment.pay')}
          </Button>
          <Button onClick={handleCancel}>{t('payment.cancel')}</Button>
        </FormCard>
      </div>
    </MainLayout>
  );
}

export default PaymentPage;
