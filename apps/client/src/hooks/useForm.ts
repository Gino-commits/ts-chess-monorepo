import { useState } from "react";
import type { ChangeEvent } from "react";

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export function useForm<T extends Record<string, unknown>>(initialValues: T){
    const [values, setValues] = useState<T>(initialValues);

    const handleChange = (e: ChangeEvent<FieldElement>) => {
        const { name, value, type } = e.target;
        const newValue = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

        setValues((prev) => ({ ...prev, [name]: newValue }));
    }

    return { values, setValues, handleChange };
}