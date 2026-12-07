/** Opening-hours helper evaluated in Pakistan Standard Time. */
export function timeInPakistan(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function isOpenNow(openingTime = "11:00", closingTime = "23:59", date = new Date()) {
  const now = timeInPakistan(date);
  if (openingTime <= closingTime) {
    return now >= openingTime && now <= closingTime;
  }
  // Crosses midnight, e.g. 18:00 - 02:00
  return now >= openingTime || now <= closingTime;
}
