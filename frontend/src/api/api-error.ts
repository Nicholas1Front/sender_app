import axios from "axios";
import type { ApiErrorResponse } from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const getPortugueseMessage = (status: number): string => {
  if (status === 0) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";
  }

  if (status === 408) {
    return "O servidor demorou para responder. Tente novamente.";
  }

  if (status === 400) {
    return "Não foi possível processar sua solicitação. Verifique os dados e tente novamente.";
  }

  if (status === 401) {
    return "Não foi possível autenticar. Verifique seus dados e tente novamente.";
  }

  if (status === 403) {
    return "Você não tem permissão para realizar esta ação.";
  }

  if (status === 404) {
    return "Não foi possível encontrar as informações solicitadas.";
  }

  if (status === 409) {
    return "Essas informações já estão em uso. Verifique os dados e tente novamente.";
  }

  if (status === 422) {
    return "Alguns dados são inválidos. Verifique os campos e tente novamente.";
  }

  if (status === 429) {
    return "Muitas tentativas em pouco tempo. Aguarde um pouco e tente novamente.";
  }

  if (status >= 500) {
    return "Ocorreu um problema no servidor. Tente novamente mais tarde.";
  }

  return "Não foi possível concluir sua solicitação. Tente novamente.";
};

export const normalizeApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response;
    const status = response?.status ?? (error.code === "ECONNABORTED" ? 408 : 0);
    const code = response?.data?.code || (status === 408 ? "REQUEST_TIMEOUT" : status === 0 ? "NETWORK_ERROR" : "API_ERROR");

    return new ApiError(getPortugueseMessage(status), status, code);
  }

  return new ApiError(
    "Ocorreu um erro inesperado. Tente novamente.",
    0,
    "UNKNOWN_ERROR",
  );
};
