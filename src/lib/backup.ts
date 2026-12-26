/** Câu nhắc sao lưu; quá 30 ngày hoặc chưa làm lần nào thì `old`. */
export function backupStatus(last?: string, now = Date.now()): { text: string; old: boolean } {
  if (!last) return { text: 'Chưa sao lưu lần nào', old: true };
  const days = Math.floor((now - Date.parse(last)) / 864e5);
  return { text: `Sao lưu gần nhất: ${days === 0 ? 'hôm nay' : `${days} ngày trước`}`, old: days > 30 };
}
