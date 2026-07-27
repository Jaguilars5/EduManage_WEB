import { useNavigate } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { useCustomFormik } from "@shared/hooks/useCustomFormik";
import { useAppDispatch, useAppSelector } from "@shared/redux/hooks";

import { tokenManager } from "./auth-token.manager";
import { authService } from "./auth.service";
import {
    loginError, loginPending, loginSuccess, refreshError, refreshSuccess, selectAuthError,
    selectAuthStatus
} from "./auth.slice";
import { loginSchema } from "./auth.utils";

interface AuthFormValues {
  username: string;
  password: string;
  rememberMe: boolean;
}

const REMEMBERED_USERNAME_KEY = "auth_remembered_username";

const getRememberedUsername = (): string => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(REMEMBERED_USERNAME_KEY) ?? "";
};

const setRememberedUsername = (username: string, rememberMe: boolean): void => {
  if (typeof window === "undefined") return;
  if (rememberMe) {
    localStorage.setItem(REMEMBERED_USERNAME_KEY, username);
    return;
  }
  localStorage.removeItem(REMEMBERED_USERNAME_KEY);
};

export const useAuthForm = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const status = useAppSelector(selectAuthStatus);
  const authError = useAppSelector(selectAuthError);
  const rememberedUsername = getRememberedUsername();

  const formik = useCustomFormik<AuthFormValues>({
    initialValues: {
      username: rememberedUsername,
      password: "",
      rememberMe: Boolean(rememberedUsername),
    },
    validationSchema: loginSchema,
    onSubmit: async (values, helpers) => {
      try {
        dispatch(loginPending());
        const { rememberMe, ...credentials } = values;
        const result = await authService.login(credentials);
        setRememberedUsername(credentials.username, rememberMe);
        dispatch(loginSuccess({ user: result.user }));
        if (result.user.must_change_password) {
          navigate("/change-password", { replace: true });
        } else {
          navigate(PROTECTED_ROUTES.DASHBOARD, { replace: true });
        }
      } catch (err) {
        dispatch(
          loginError(
            err instanceof Error ? err.message : "Error al iniciar sesión",
          ),
        );
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  return {
    formik,
    isLoading: formik.isSubmitting || status === "loading",
    authError,
  };
};

import type { AppDispatch } from "@shared/redux/store";

export async function refreshSession(dispatch: AppDispatch) {
  const refreshToken = tokenManager.getRefreshToken();
  if (!refreshToken) throw new Error("No hay refresh token disponible");
  try {
    const result = await authService.refreshTokens(refreshToken);
    dispatch(refreshSuccess({ user: result.user }));
    return result;
  } catch (err) {
    dispatch(refreshError());
    throw err;
  }
}
