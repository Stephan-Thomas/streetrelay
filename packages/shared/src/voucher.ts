// Voucher utilities and types (partial implementation)

export type Voucher = {
  amount: string; // in lumens or stroops
  expiresAt: string; // ISO timestamp
  nonce: string;
  sender: string; // public key
  signature?: string;
};

export function createVoucher(payload: Omit<Voucher, 'signature'>, signFn: (data: string)=>Promise<string>) : Promise<Voucher> {
  // TODO: improve canonical serialization and signature scheme
  const data = JSON.stringify(payload);
  return signFn(data).then(sig => ({...payload, signature: sig}));
}

export function verifyVoucher(v: Voucher, verifyFn: (data:string, sig:string)=>Promise<boolean>) : Promise<boolean> {
  const {signature, ...payload} = v;
  if (!signature) return Promise.resolve(false);
  // TODO: add replay protection, nonce checks, and stronger canonicalization
  return verifyFn(JSON.stringify(payload), signature);
}
