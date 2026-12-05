import axios from 'axios';

export const obtenerError = (error: unknown, predeterminado: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.errores?.[0]?.msg ||
      error.response?.data?.mensaje ||
      predeterminado;
  }

  return predeterminado;
};
