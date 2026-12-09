import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import FormCard from '../../../../../components/FormCard/FormCard';
import Input from '../../../../../components/Input/Input';
import Button from '../../../../../components/Button/Button';
import Icon from '../../../../../components/Icon/Icon';
import PhotoUpload from '../../AnnouncementsSection/PhotoUpload/PhotoUpload';
import useAuth from '../../../../../hooks/useAuth';
import { fileUrl } from '../../../../../services/api';
import styles from './ProfileTab.module.css';

const stats = [
  { id: 'books', value: 5, icon: 'book' },
  { id: 'stars', value: 12, icon: 'star' },
  { id: 'trades', value: 3, icon: 'trades' },
];

function ProfileTab() {
  const { t } = useTranslation();
  const { user, updateUser, uploadAvatar } = useAuth();
  const [form, setForm] = useState({
    name: user.name ?? '',
    surname: user.surname ?? '',
    birthDate: user.birthDate ?? '',
    email: user.email ?? '',
    address: user.address ?? '',
  });
  const [status, setStatus] = useState(null);
  const [avatarError, setAvatarError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setStatus(null);
  }

  async function handleAvatar(file) {
    setAvatarError(null);
    try {
      await uploadAvatar(file);
    } catch (err) {
      setAvatarError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await updateUser(form);
      setStatus({ kind: 'success', text: t('account.profile.saved') });
    } catch (err) {
      setStatus({ kind: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.layout} onSubmit={handleSubmit}>
      <FormCard title={t('account.profile.title')}>
        <Input
          name="name"
          placeholder={t('account.profile.name')}
          value={form.name}
          onChange={handleChange}
          required
        />
        <Input
          name="surname"
          placeholder={t('account.profile.surname')}
          value={form.surname}
          onChange={handleChange}
        />
        <Input
          name="birthDate"
          placeholder={t('account.profile.birthDate')}
          value={form.birthDate}
          onChange={handleChange}
        />
        <Input
          type="email"
          name="email"
          placeholder={t('account.profile.email')}
          value={form.email}
          onChange={handleChange}
          required
        />
        <Input
          name="address"
          placeholder={t('account.profile.address')}
          value={form.address}
          onChange={handleChange}
        />
        {status && <p className={styles[status.kind]}>{status.text}</p>}
        <Button type="submit" disabled={isSubmitting}>
          {t('account.profile.save')}
        </Button>
      </FormCard>

      <div className={styles.side}>
        <PhotoUpload
          variant="avatar"
          imageUrl={fileUrl(user.avatar)}
          onSelect={handleAvatar}
        />
        {avatarError && <p className={styles.error}>{avatarError}</p>}
        <section className={styles.progress}>
          <h2 className={styles.progressTitle}>
            {t('account.profile.progress')}
          </h2>
          <p className={styles.level}>{t('account.profile.level')}</p>
          <div className={styles.bar}>
            <div className={styles.fill} style={{ width: '65%' }}></div>
          </div>
          <ul className={styles.stats}>
            {stats.map((stat) => (
              <li key={stat.id} className={styles.stat}>
                <Icon name={stat.icon} strokeWidth="1.2" />
                <span>
                  {stat.value} {t(`account.profile.${stat.id}`)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </form>
  );
}

export default ProfileTab;
