import { useState } from "react";
import FormPageLayout from "../components/FormPageLayout.jsx"
import TextField from "../components/TextField.jsx"
import { useForm } from "../hooks/useForm.js"
import { useFormSubmit } from "../hooks/useFormSubmit.js"
import { useRouter } from "../hooks/useRouter.js";
import { loginSchema } from "@chess/shared";
import { getZodFlattenedErrors } from "@chess/shared";
import type { ZodErrors } from "../types/types.js";
import { request } from "../api/client.js";
import styles from "./LoginPage.module.css"
import ALink from "../components/ALink.js";

export default function LoginPage() {
    const { handleChange, values } = useForm({ identifier: "", password: "" });
    const { navigateTo } = useRouter();
    const [fieldErrors, setFieldErrors] = useState<ZodErrors>({});

    const { handleSubmit, loading, error, setError } = useFormSubmit(values, async (v) => {
        const result = loginSchema.safeParse(v);
        const errors: ZodErrors = result.success ? {} : getZodFlattenedErrors(result.error);

        setFieldErrors(errors);
        if (!result.success) {
            setError(null);
            return;
        }

        await request('/auth/login', {
            method: "POST",
            credentials: "include",
            body: result.data
        });

        navigateTo("/");
    });

    return (
        <FormPageLayout title="Log In" submitLabel="Log In" onSubmit={handleSubmit} loading={loading}>

            <TextField label="Username or email:" type="text" name="identifier" error={fieldErrors.identifier?.[0]} onChange={handleChange} />
            <TextField label="Password:" type="password" name="password" error={fieldErrors.password?.[0]} onChange={handleChange} />
            {error && <p className={styles.error}>{error}</p>}
            <ALink href="/signup" className={styles.link} >Don't have an account yet?</ALink>
        </FormPageLayout>
    )
}