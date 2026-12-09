import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../../../components/Icon/Icon';
import styles from './PhotoUpload.module.css';

function PhotoUpload({ variant = 'book', imageUrl = null, onSelect }) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState(null);

  const handleChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      if (onSelect) {
        onSelect(file);
      }
    }
  };

  const shown = preview ?? imageUrl;

  return (
    <label className={styles.card}>
      <input
        className={styles.input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
      />
      {shown ? (
        <img className={styles.preview} src={shown} alt={t('photo.preview')} />
      ) : (
        <Icon className={styles.icon} name={variant} strokeWidth="0.8" />
      )}
      <span className={styles.text}>{t('photo.add')}</span>
    </label>
  );
}

export default PhotoUpload;
