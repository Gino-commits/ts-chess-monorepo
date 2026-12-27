import { useState } from "react";
import FormPageLayout from "../components/FormPageLayout";
import TextField from "../components/TextField";
import { useForm } from "../hooks/useForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useNavigate } from "react-router-dom";
import { loginSchema } from "@chess/shared";
import { getZodFlattenedErrors } from "@chess/shared";
import type { ZodErrors } from "../types/types";
import { request } from "../api/client";
import styles from "./LoginPage.module.css";
import ALink from "../components/ALink";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { handleChange, values } = useForm({ identifier: "", password: "" });
  const navigate = useNavigate();
  const {} = useAuth();
  const [fieldErrors, setFieldErrors] = useState<ZodErrors>({});

  const { handleSubmit, loading, error } = useFormSubmit(values, async (v) => {
    const result = loginSchema.safeParse(v);
    const errors: ZodErrors = result.success ? {} : getZodFlattenedErrors(result.error);

    setFieldErrors(errors);
    if (!result.success) {
      return;
    }

    await request("/auth/login", {
      method: "POST",
      credentials: "include",
      body: result.data,
    });

    navigate("/home");
  });

  return (
    <FormPageLayout title="Log In" submitLabel="Log In" onSubmit={handleSubmit} loading={loading}>
      <TextField label="Username or email:" type="text" name="identifier" error={fieldErrors.identifier?.[0]} onChange={handleChange} />
      <TextField label="Password:" type="password" name="password" error={fieldErrors.password?.[0]} onChange={handleChange} />
      {error && <p className={styles.error}>{error}</p>}
      <ALink href="/signup" className={styles.link}>
        Don't have an account yet?
      </ALink>
    </FormPageLayout>
  );
}
