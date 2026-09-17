/**
 * Division hash.
 *
 * h(k) = k mod m.
 *
 * @param k Hash key
 * @param m Table size
 * @returns Hash
 */
function divisionHash(k: number, m: number = 16): number {
  return k % m;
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

class UniversalHash {
  private readonly prime: number;
  private readonly numBuckets: number;
  private a!: number;
  private b!: number;

  /**
   * @param numBuckets - Number of slots in the hash table (m)
   * @param prime - A prime number greater than max expected numeric key value (default: 2^31 - 1)
   */
  constructor(numBuckets: number = 16, prime: number = 2147483647) {
    if (numBuckets <= 0) {
      throw new Error("Number of buckets must be positive.");
    }
    if (prime <= numBuckets) {
      throw new Error(
        "Prime must be strictly greater than the number of buckets.",
      );
    }

    this.numBuckets = numBuckets;
    this.prime = prime;
    this.reseed();
  }

  /**
   * Randomly selects new parameters 'a' and 'b' to pick a new hash function from the family.
   */
  public reseed(): void {
    // a in [1, prime - 1]
    this.a = Math.floor(Math.random() * (this.prime - 1)) + 1;
    // b in [0, prime - 1]
    this.b = Math.floor(Math.random() * this.prime);
  }

  /**
   * Hashes a non-negative integer key to a bucket index [0, numBuckets - 1].
   */
  public hashNumber(key: number): number {
    if (key < 0 || !Number.isInteger(key)) {
      throw new Error("Key must be a non-negative integer.");
    }

    // Using BigInt to prevent 64-bit float precision loss during (a * key + b)
    const bigA = BigInt(this.a);
    const bigKey = BigInt(key);
    const bigB = BigInt(this.b);
    const bigPrime = BigInt(this.prime);
    const bigBuckets = BigInt(this.numBuckets);

    const hashValue = ((bigA * bigKey + bigB) % bigPrime) % bigBuckets;
    return Number(hashValue);
  }

  /**
   * Converts string inputs into integer representation using polynomial rolling hash,
   * then applies the universal hash function.
   */
  public hashString(key: string): number {
    let numericKey = 0;
    const base = 31; // Multiplier for polynomial hashing

    for (let i = 0; i < key.length; i++) {
      numericKey = (numericKey * base + key.charCodeAt(i)) % this.prime;
    }

    return this.hashNumber(numericKey);
  }
}

function main() {
  const keys = [0, 1, 2, 12, 9, 27, 1002, 19921299, 2124512];
  const universalHash = new UniversalHash();

  keys.forEach((k) => {
    console.log(
      `key = ${k} | D-hash = ${divisionHash(k)} | M-hash = ${multiplicationHash(k)} | MP-hash = ${multiplyShiftHash(k)} | U-hash = ${universalHash.hashNumber(k)}`,
    );
  });
}

main();

// --- Example Usage ---

// const buckets = 100;
// const hasher = new UniversalHash(buckets);

// // Hashing numbers
// console.log("Hash of 42:", hasher.hashNumber(42));
// console.log("Hash of 1337:", hasher.hashNumber(1337));

// // Hashing strings
// console.log('Hash of "hello":', hasher.hashString("hello"));
// console.log('Hash of "world":', hasher.hashString("world"));

// // Reseed to switch to a different hash function in the family
// hasher.reseed();
// console.log('Hash of "hello" after reseed:', hasher.hashString("hello"));
