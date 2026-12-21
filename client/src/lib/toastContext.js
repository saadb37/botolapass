import { createContext, useContext } from "react";

export const ToastContext = createContext({ success: () => {}, error: () => {} });

/** const toast = useToast(); toast.success("Match créé"); toast.error("Échec"); */
export const useToast = () => useContext(ToastContext);
