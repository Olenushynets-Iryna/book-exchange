import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../Icon/Icon';
import styles from './Input.module.css';

function Input({ type = 'text', ...props }) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  const field = (
    <input
      className={`${styles.input} ${isPassword ? styles.withEye : ''}`}
      type={isPassword && isVisible ? 'text' : type}
      {...props}
    />
  );

  if (!isPassword) {
    return field;
  }

  return (
    <div className={styles.wrap}>
      {field}
      <button
        type="button"
        className={styles.eye}
        aria-label={isVisible ? t('auth.hidePassword') : t('auth.showPassword')}
        onClick={() => setIsVisible(!isVisible)}
      >
        <Icon name={isVisible ? 'eyeOff' : 'eye'} />
      </button>
    </div>
  );
}

export default Input;
