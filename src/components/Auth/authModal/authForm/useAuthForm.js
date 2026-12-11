import { useLayoutEffect, useRef, useState } from "react";
import { validate } from "../../../../validations/validate";
import useRegister from "../../../../hooks/useRegister";
import useLogin from "../../../../hooks/useLogin";

export default function useAuthForm(activeTab, onSuccess, onRegistered, initialEmail = "") {
    const { register, loading: registerLoading } = useRegister();
    const { login, loading: loginLoading } = useLogin();
    const [errors, setErrors] = useState({});
    const [fields, setFields] = useState({ username: "", email: initialEmail, password: "", confirmPassword: "" });
    const [currentError, setSubmitError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isErrorVisible, setIsErrorVisible] = useState(false);
    const mounted = useRef(true);
    const loading = registerLoading || loginLoading;

    useLayoutEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    const setField = (key) => (event) => {
        setFields((previous) => ({ ...previous, [key]: event.target.value }));
        setErrors((previous) => ({ ...previous, [key]: "" }));
        setSubmitError("");
        setIsErrorVisible(false);
    };

    async function handleSubmit(event) {
        event.preventDefault();
        if (loading) return;
        setSubmitError("");
        setIsErrorVisible(false);

        const form = { ...fields, username: fields.username.trim(), email: fields.email.trim() };
        const issues = validate(activeTab, form);
        setErrors(issues);
        const [firstInvalid] = Object.keys(issues);
        if (firstInvalid) {
            event.currentTarget.elements.namedItem(firstInvalid)?.focus();
            return;
        }

        try {
            if (activeTab === "register") {
                await register({ username: form.username, email: form.email, password: form.password });
                if (!mounted.current) return;
                onRegistered(form.email);
            } else {
                const result = await login({ email: form.email, password: form.password });
                if (!mounted.current) return;
                if (!result?.data) throw new Error("Sesi masuk belum tersedia.");
                onSuccess(result.data);
            }
        } catch (error) {
            if (!mounted.current) return;
            const detail = error.response?.data?.errors || error.response?.data?.message;
            const message = typeof detail === "string" ? detail : activeTab === "register"
                ? "Pendaftaran belum berhasil. Coba lagi."
                : "Belum bisa masuk. Coba lagi.";
            setSubmitError(message);
            setIsErrorVisible(true);
        }
    }

    return {
        fields,
        errors,
        loading,
        currentError,
        isErrorVisible,
        showPassword,
        showConfirm,
        setField,
        setShowPassword,
        setShowConfirm,
        setIsErrorVisible,
        handleSubmit,
    };
}
