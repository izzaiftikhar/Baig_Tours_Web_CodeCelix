export const money = (n: number) => 'PKR ' + Number(n).toLocaleString('en-US');
export const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);
export const date = (d: string) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
