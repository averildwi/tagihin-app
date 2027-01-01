export interface BankTransferOption {
  code: string
  name: string
  accountNumber: string
  logo: string
}

// Nomor rekening di bawah masih placeholder (semua nol).
// Ganti accountNumber dengan nomor rekening asli sebelum halaman dibagikan ke klien.
export const bankTransferOptions: BankTransferOption[] = [
  { code: 'BCA', name: 'Bank BCA', accountNumber: '0000000000', logo: '/banks/bca.svg' },
  {
    code: 'MANDIRI',
    name: 'Bank Mandiri',
    accountNumber: '0000000000000',
    logo: '/banks/mandiri.svg',
  },
  { code: 'BNI', name: 'Bank BNI', accountNumber: '0000000000', logo: '/banks/bni.svg' },
  {
    code: 'BRI',
    name: 'Bank BRI',
    accountNumber: '000000000000000',
    logo: '/banks/bri.svg',
  },
]
