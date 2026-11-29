import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { fileUrl } from '../../services/api';
import styles from './BookCard.module.css';

function BookCard({ title, price, image, to }) {
  const { t } = useTranslation();

  // Шляхи, завантажені на сервер (/uploads/...), беремо з сервера.
  // Інші (наприклад, картинки з проєкту) лишаємо як є.
  const imageSrc =
    image && image.startsWith('/uploads') ? fileUrl(image) : image;

  const card = (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        {imageSrc && (
          <img className={styles.image} src={imageSrc} alt={title} />
        )}
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{title}</h3>
        {price && (
          <span className={styles.price}>{t('card.price', { price })}</span>
        )}
      </div>
    </article>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default BookCard;
