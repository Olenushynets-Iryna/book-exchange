import { Link, NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import Logo from '../../../components/Logo/Logo';
import Icon from '../../../components/Icon/Icon';
import useAuth from '../../../hooks/useAuth';
import styles from './AccountSidebar.module.css';
import { fileUrl } from '../../../services/api';

const items = [
  {
    to: '/account/settings',
    labelKey: 'account.sidebar.settings',
    icon: 'settings',
  },
  {
    to: '/account/announcements',
    labelKey: 'account.sidebar.announcements',
    icon: 'announcements',
  },
  {
    to: '/account/orders',
    labelKey: 'account.sidebar.orders',
    icon: 'orders',
  },
];

function AccountSidebar() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.top}>
        <Link to="/" aria-label={t('header.home')}>
          <Logo />
        </Link>
      </div>
      <div className={styles.user}>
        {user?.avatar ? (
          <img
            className={styles.avatarImage}
            src={fileUrl(user.avatar)}
            alt={user.name}
          />
        ) : (
          <Icon className={styles.avatar} name="avatar" />
        )}
        <span className={styles.nickname}>{user?.name}</span>
      </div>
      <nav className={styles.nav}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.item} ${isActive ? styles.itemActive : ''}`
            }
          >
            <Icon name={item.icon} />
            {t(item.labelKey)}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default AccountSidebar;
