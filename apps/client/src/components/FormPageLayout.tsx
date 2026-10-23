import type { ReactNode } from "react";
import styles from './FormPageLayout.module.css'
import type { SubmitEvent } from "react";

type FormPageLayoutProps = {
    title: string,
    submitLabel: string,
    loading?: boolean,
    onSubmit: (e: SubmitEvent<HTMLFormElement>) => void,
    children: ReactNode,
}

export default function FormPageLayout({ children, title, submitLabel, loading, onSubmit }: FormPageLayoutProps) {
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <h1>{title}</h1>
                <form className={styles.form} onSubmit={onSubmit}>
                    {children}
                    <button type="submit" className={styles.button}>{loading ? "Sending..." : submitLabel}</button>
                </form>
            </div>
        </main>
    );
}