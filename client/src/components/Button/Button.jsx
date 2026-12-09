import styles from './Button.module.css';

// icon і type свої, а все інше (disabled, onClick, aria-*, form...) йде на <button>
function Button({ children, icon, type = 'button', ...props }) {
  return (
    <button className={styles.button} type={type} {...props}>
      {icon && <img className={styles.icon} src={icon} alt="" />}
      {children}
    </button>
  );
}

export default Button;
