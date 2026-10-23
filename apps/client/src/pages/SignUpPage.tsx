import FormPageLayout from "../components/FormPageLayout"
import TextField from "../components/TextField"
import { useForm } from "../hooks/useForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { request } from "../api/client";
import { useRouter } from "../hooks/useRouter";
import { registerSchema } from "@chess/shared";
import styles from "./SignUpPage.module.css"
import { useState } from "react";
import { getZodFlattenedErrors } from "@chess/shared";
import ALink from "../components/ALink";


export default function SignUpPage() {
    const { handleChange, values } = useForm({ email: "", username: "", password: "", confirmPassword: "" });
    const { navigateTo } = useRouter();
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});

    const { handleSubmit, loading, error, setError } = useFormSubmit(values, async (v) => {
        const { confirmPassword, ...data } = v;

        const result = registerSchema.safeParse(data);

        const errors: Record<string, string[] | undefined> = result.success ? {} : getZodFlattenedErrors(result.error);

        if (data.password !== confirmPassword) {
            errors.confirmPassword = ["Passwords don't match"];
        }

        setFieldErrors(errors);
        if (!result.success || errors.confirmPassword) {
            setError(null);
            return;
        }

        await request('/auth/register', {
            body: result.data,
            method: "POST",
            credentials: 'include'
        });
        navigateTo('/');
    });


    return (
        <FormPageLayout title="Sign up" submitLabel="Create Account" onSubmit={handleSubmit} loading={loading}>
            <TextField label="Email:" type="email" name="email" error={fieldErrors.email?.[0]} onChange={handleChange} />
            <TextField label="Username:" type="text" name="username" error={fieldErrors.username?.[0]} onChange={handleChange} />
            <TextField label="Password:" type="password" name="password" error={fieldErrors.password?.[0]} onChange={handleChange} />
            <TextField label="Confirm password:" type="password" name="confirmPassword" error={fieldErrors.confirmPassword?.[0]} onChange={handleChange} />
            {error && <p className={styles.error}>{error}</p>}
            <ALink href="/login" className={styles.link} >I have an account already</ALink>
        </FormPageLayout>
    )
}