import { useId, type InputHTMLAttributes } from "react"
import styles from './TextField.module.css'

type TextFieldProps = {
    label: string,
    error?: string
} & InputHTMLAttributes<HTMLInputElement>

export default function TextField({ label, id, error, ...props }: TextFieldProps) {
    const inputId = useId();
    const finalId = id || inputId;
    return (
        <div className={styles.container}>
            <label htmlFor={finalId}>
                {label}
            </label>
            <input id={finalId} {...props} className={styles.input} />
            {error && <p className={styles.error}>{error}</p>}
        </div>
    )
}