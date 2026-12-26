/** Deja solo los dígitos. Vacío es `null`; con letras no pasa la validación. */
export const cleanPhone = (value: string) => value.replace(/[\s+().-]/g, "") || null;
