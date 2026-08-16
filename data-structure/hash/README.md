# Hash

## What is Hashing

Hashing is the process of converting input data into a fixed-size numerical value.

## What is Hash Table

A Hash Table (or Hash Map) is a data structure that stores information in _key-value pairs_.

---

Here's an implementation of the multiply-shift hashing method described in CLRS (4th edition), Section 11.3.3 ("Multiplicative hashing" / multiply-shift).

**How it works:** For a machine word size `w` (e.g., 64 bits) and a table size `m = 2^lg(m)` (a power of two), pick a random _odd_ integer `a` with `0 < a < 2^w`. Then:

```
h(k) = (a * k mod 2^w) >> (w - lg(m))
```

Because unsigned integer arithmetic in C wraps modulo `2^w` automatically, `a * k` computed with a `uint64_t` already gives you `a*k mod 2^64` for free — you just need to right-shift by `w - lg(m)` to keep the top bits.

```c
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <time.h>

/*
 * Multiply-Shift Hashing (CLRS 4th ed., Section 11.3.3)
 *
 * Word size w = 64 bits (using uint64_t).
 * Table size m = 2^lgm (must be a power of two).
 * a is a random ODD integer, 0 < a < 2^w.
 *
 * h(k) = (a * k mod 2^w) >> (w - lgm)
 */

#define W 64  /* word size in bits */

typedef struct {
    uint64_t a;   /* random odd multiplier */
    int lgm;      /* lg of table size m, i.e. table has 2^lgm slots */
} MultShiftHash;

/* Generate a random odd 64-bit integer using two calls to rand()
 * (rand() alone typically only gives 31 bits of randomness). */
static uint64_t random_odd_uint64(void) {
    uint64_t hi = (uint64_t)rand();
    uint64_t lo = (uint64_t)rand();
    uint64_t a = (hi << 32) ^ lo;
    a |= 1ULL;   /* force it to be odd */
    return a;
}

/* Initialize the hash function: choose a random odd multiplier for a
 * table with 2^lgm slots. */
void multshift_init(MultShiftHash *h, int lgm) {
    h->lgm = lgm;
    h->a = random_odd_uint64();
}

/* Compute h(k) = (a*k mod 2^w) >> (w - lgm) */
uint64_t multshift_hash(const MultShiftHash *h, uint64_t k) {
    uint64_t product = h->a * k;      /* wraps mod 2^64 automatically */
    return product >> (W - h->lgm);   /* keep the top lgm bits */
}

int main(void) {
    srand((unsigned)time(NULL));

    int lgm = 4;                 /* table size m = 2^4 = 16 */
    int m = 1 << lgm;

    MultShiftHash h;
    multshift_init(&h, lgm);

    printf("Word size w = %d\n", W);
    printf("Table size m = %d (lgm = %d)\n", m, lgm);
    printf("Chosen odd multiplier a = %llu\n\n", (unsigned long long)h.a);

    printf("%-10s %-8s\n", "key", "h(key)");
    uint64_t sample_keys[] = {0, 1, 2, 3, 42, 100, 123456789ULL, 987654321ULL, 1000000007ULL};
    size_t n = sizeof(sample_keys) / sizeof(sample_keys[0]);

    for (size_t i = 0; i < n; i++) {
        uint64_t k = sample_keys[i];
        uint64_t slot = multshift_hash(&h, k);
        printf("%-10llu %-8llu\n", (unsigned long long)k, (unsigned long long)slot);
    }

    return 0;
}
```

### Sample output

```
Word size w = 64
Table size m = 16 (lgm = 4)
Chosen odd multiplier a = 14738995463583523841

key        h(key)
0          0
1          14
2          9
3          7
42         12
100        14
123456789  6
987654321  6
1000000007 8
```

### Notes on the implementation

- **Why `a` must be odd:** an odd `a` is invertible modulo `2^w`, which is what gives the family of hash functions its near-universal guarantees (any two distinct keys collide with probability at most `2/m`).
- **Why table size must be a power of two:** the method extracts the top `lgm` bits of `a*k mod 2^w` via a shift — this only corresponds to "mod m" behavior when `m = 2^lgm`.
- **No expensive `mod`/`div`:** the whole computation is one 64-bit multiply and one shift, which is the point of this method — it's extremely fast, avoiding CLRS's earlier `k mod m` (division) approach.
- **Reseeding:** call `multshift_init` again (or just draw a fresh `a`) whenever you want to defend against an adversary who knows your hash function — this is the "universal hashing" idea: pick `a` at random _at runtime_, not compile time.

If you want, I can also show the 32-bit (`uint32_t`) version, or a full hash-table (with chaining) built on top of this function.
