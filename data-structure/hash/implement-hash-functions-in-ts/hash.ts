/**
 * Hash Functions Module
 * Maps dynamic keys to an integer index in the range [0, m - 1].
 */
export class HashFunctions {
  /**
   * 1. DIVISION METHOD
   * Formula: h(k) = k mod m
   *
   * @param key Non-negative integer key
   * @param m Table size (ideally a prime number not close to a power of 2)
   */
  static divisionMethod(key: number, m: number): number {
    if (m <= 0) throw new Error("Table size m must be greater than 0.");

    // Ensure non-negative modulo handling
    return ((key % m) + m) % m;
  }

  /**
   * 2. MULTIPLICATION METHOD (Knuth's Method)
   * Formula: h(k) = floor(m * (k * A mod 1))
   *
   * @param key Non-negative integer key
   * @param m Table size
   * @param A Constant fractional multiplier (0 < A < 1).
   *          Knuth suggests A ≈ (sqrt(5) - 1) / 2 ≈ 0.6180339887
   */
  static multiplicationMethod(
    key: number,
    m: number,
    A: number = (Math.sqrt(5) - 1) / 2,
  ): number {
    if (A <= 0 || A >= 1)
      throw new Error("Constant A must be between 0 and 1.");
    if (m <= 0) throw new Error("Table size m must be greater than 0.");

    const fractionalPart = (key * A) % 1;
    return Math.floor(m * fractionalPart);
  }

  /**
   * 3. MULTIPLY-SHIFT METHOD
   * Formula: h(k) = ((a * k) mod 2^w) >> (w - r)
   * Where table size m = 2^r, word size is w bits, and 'a' is an odd integer.
   * Uses BigInt to safely handle 32-bit integer arithmetic without float overflow.
   *
   * @param key Non-negative integer key
   * @param r Index size in bits (Table size m = 2^r)
   * @param w Word size in bits (e.g., 32 bits)
   * @param a Odd constant integer < 2^w
   */
  static multiplyShiftMethod(
    key: number,
    r: number,
    w: number = 32,
    a: number = 2654435769, // Popular 32-bit odd multiplier (Knuth's Golden Ratio constant)
  ): number {
    if (r <= 0 || r >= w) throw new Error("r must be in range (0, w)");

    const keyBig = BigInt(key);
    const aBig = BigInt(a);

    const wordMask = (1n << BigInt(w)) - 1n; // Mask for 2^w - 1
    const shiftBits = BigInt(w - r);

    // ((a * k) mod 2^w) >> (w - r)
    const hash = ((aBig * keyBig) & wordMask) >> shiftBits;

    return Number(hash);
  }
}

function _() {
  const key = 123456;

  // 1. Division Method (Preferred table size: prime numbers like 101)
  const mPrime = 101;
  console.log("Division Hash:", HashFunctions.divisionMethod(key, mPrime));

  // 2. Multiplication Method (Table size m = 100)
  const mSize = 100;
  console.log(
    "Multiplication Hash:",
    HashFunctions.multiplicationMethod(key, mSize),
  );

  // 3. Multiply-Shift Method (Table size m = 2^8 = 256, so r = 8)
  const r = 8; // Bit width for table size 256
  console.log(
    "Multiply-Shift Hash:",
    HashFunctions.multiplyShiftMethod(key, r),
  );
}

/**
 * Division hash.
 *
 * h(k) = k mod m.
 *
 * @param key Hash key
 * @param m Table size
 * @returns Hash
 */
function divisionHash(key: number, m: number = 16): number {
  return key % m;
}

/**
 * Multiplication hash.
 *
 * h(k) = ⌊m(Ak mod 1)⌋, where 1 < A < 1.
 *
 * @param k Hash key
 * @param m Table size
 * @param A Constant fractional multiplier (0 < A < 1).
 *          Knuth suggests A ≈ (sqrt(5) - 1) / 2 ≈ 0.6180339887
 * @returns Hash
 */
function multiplicationHash(
  k: number,
  m: number = 16,
  A: number = (Math.sqrt(5) - 1) / 2,
): number {
  return Math.floor(m * ((k * A) % m));
}

/**
 * multiply-shift hash.
 *
 * h(k) = (ka mod 2^w) >> (w-l), here a = A 2^w and table size, m=2^l,
 * where 0 < A < 1 so, 0 < a < 2^w
 *
 * @param k Hash key
 * @param l Index size in bits (Table size m = 2^l)
 * @param w Word size in bits (e.g., 32 bits)
 * @param a Odd constant integer < 2^w
 * @returns Hash
 */
function multiplyShiftHash(
  k: number,
  r: number = 4,
  w: number = 32,
  a: number = 2654435769,
): number {
  const keyBig = BigInt(k);
  const aBig = BigInt(a);

  // Mask for 2^w - 1
  const wordMask = (1n << BigInt(w)) - 1n;
  const shiftBits = BigInt(w - r);

  // ((a * k) mod 2^w) >> (w - r)
  const hash = ((aBig * keyBig) & wordMask) >> shiftBits;

  return Number(hash);
}

function main() {
  const keys = [0, 1, 2, 12, 9, 27, 1002, 19921299, 2124512];

  keys.forEach((k) => {
    console.log(
      `key = ${k} | D-hash = ${divisionHash(k)} | M-hash = ${multiplicationHash(k)} | MP-hash = ${multiplyShiftHash(k)}`,
    );
  });
}

main();
