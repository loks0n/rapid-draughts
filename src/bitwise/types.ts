/**
 * A 64 bit integer, as two signed 32 bit halves. JavaScript engines store
 * signed 32 bit integers without allocating, unlike a BigInt or a typed array.
 */
export type Long = { readonly low: number; readonly high: number };
export type Bitboard = number | Long;
