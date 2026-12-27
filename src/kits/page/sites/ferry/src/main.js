import { showTicket } from './ticket.js';
import { showNotices } from './banner.js';

// the form for new notices is on /crew/notice.html (no link, so that passengers do not find it)
showTicket(new URLSearchParams(window.location.search).get('no') ?? 'F-2231');
showNotices();
