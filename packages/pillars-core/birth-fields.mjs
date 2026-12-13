export function normalizeBirthFields(date, time) {
  let birthDate = date.trim();
  let birthTime = time.trim();
  if (/^\d{8}$/.test(birthDate)) {
    birthDate = birthDate.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
  }
  if (/^\d{4}$/.test(birthTime)) {
    birthTime = birthTime.replace(/^(\d{2})(\d{2})$/, '$1:$2');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    throw new Error('Enter the birth date as YYYY-MM-DD or YYYYMMDD.');
  }
  if (birthTime && !/^\d{2}:\d{2}$/.test(birthTime)) {
    throw new Error('Enter the local time as HH:MM or HHMM, or leave it blank.');
  }
  return { birthDate, birthTime };
}
