// Đọc và viết số kg theo kiểu Việt Nam: 7,5 chứ không phải 7.5.

/** 7.5 → "7,5". Dữ liệu lưu vẫn là số thường. */
export const kgVi = (kg: number) => String(kg).replace('.', ',');

/** Giữ trong 0..max, bỏ phần lẻ do máy tính cộng số thập phân. */
export const clampKg = (kg: number, max: number) => Math.min(max, Math.max(0, Math.round(kg * 100) / 100));

/** Đọc số đang gõ, dấu phẩy và dấu chấm như nhau vì bàn phím mỗi máy một kiểu. Không phải số kg thì trả về undefined. */
export const parseKg = (text: string) => (/^\d*[.,]?\d{0,2}$/.test(text) ? Number(`0${text.replace(',', '.')}`) : undefined);
