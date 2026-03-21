export function getRemainingTicketCount(ticketType) {
  const stock = Number(ticketType?.stock || 0);
  const reserved = Number(ticketType?.reserved || 0);
  const sold = Number(ticketType?.sold || 0);

  return Math.max(0, stock - reserved - sold);
}

export function isTicketSaleWindowOpen(ticketType, now = new Date()) {
  if (!ticketType) {
    return false;
  }

  const salesStart = ticketType.salesStart ? new Date(ticketType.salesStart) : null;
  const salesEnd = ticketType.salesEnd ? new Date(ticketType.salesEnd) : null;

  if (salesStart && !Number.isNaN(salesStart.getTime()) && salesStart > now) {
    return false;
  }

  if (salesEnd && !Number.isNaN(salesEnd.getTime()) && salesEnd < now) {
    return false;
  }

  return true;
}
