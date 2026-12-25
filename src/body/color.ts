import { Color, ColorManagement } from 'three';

// Mọi màu dùng nguyên mã sRGB, không để three.js đổi sang tuyến tính. Phải tắt trước khi tạo màu đầu tiên,
// nên file nào của mô hình cần màu thì lấy qua đây.
ColorManagement.enabled = false;
export const color = (hex: number) => new Color(hex);
