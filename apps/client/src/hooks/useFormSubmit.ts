import { useState } from "react";
import type { ComponentProps } from "react";

type SubmitHandler = NonNullable<ComponentProps<"form">["onSubmit"]>;

export function useFormSubmit<T>(values: T, action: (values: T)=> Promise<unknown>){
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const handleSubmit: SubmitHandler = async (e)=>{
        e.preventDefault();
        setLoading(true);

        try {
            await action(values);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Unknown error");
        } finally {
            setLoading(false);
        }

    }
    return { handleSubmit, loading, error, setError };
}