#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define TABLE_SIZE 10

// Node representing a single key-value entry in a linked list
typedef struct Node
{
  char *key;
  int value;
  struct Node *next;
} Node;

// Hash Table structure holding an array of bucket pointers
typedef struct
{
  Node **buckets;
  size_t capacity;
  size_t count;
} HashTable;

// Polynomial rolling hash function
unsigned int hash(const char *key, size_t capacity)
{
  unsigned int hash_val = 0;
  while (*key)
  {
    hash_val = (hash_val * 31) + (unsigned char)(*key);
    key++;
  }
  return hash_val % capacity;
}

// Create and initialize a new hash table
HashTable *ht_create(size_t capacity)
{
  HashTable *table = malloc(sizeof(HashTable));
  if (!table)
    return NULL;

  table->capacity = capacity;
  table->count = 0;

  // Allocate array of bucket pointers initialized to NULL
  table->buckets = calloc(capacity, sizeof(Node *));
  if (!table->buckets)
  {
    free(table);
    return NULL;
  }

  return table;
}

int ht_insert(HashTable *table, const char *key, int value)
{
  if (!table || !key)
    return 0;

  unsigned int index = hash(key, table->capacity);
  Node *current = table->buckets[index];

  // Check if key already exists (Update)
  while (current != NULL)
  {
    if (strcmp(current->key, key) == 0)
    {
      current->value = value;
      return 1;
    }
    current = current->next;
  }

  // Allocate new node (Insert)
  Node *new_node = malloc(sizeof(Node));
  if (!new_node)
    return 0;

  new_node->key = strdup(key); // Duplicate string memory
  new_node->value = value;
  new_node->next = table->buckets[index]; // Prepend to head of chain
  table->buckets[index] = new_node;
  table->count++;

  return 1;
}

int ht_search(HashTable *table, const char *key, int *out_value)
{
  if (!table || !key)
    return 0;

  unsigned int index = hash(key, table->capacity);
  Node *current = table->buckets[index];

  while (current != NULL)
  {
    if (strcmp(current->key, key) == 0)
    {
      if (out_value)
        *out_value = current->value;
      return 1; // Found
    }
    current = current->next;
  }

  return 0; // Not found
}

int ht_delete(HashTable *table, const char *key)
{
  if (!table || !key)
    return 0;

  unsigned int index = hash(key, table->capacity);
  Node *current = table->buckets[index];
  Node *prev = NULL;

  while (current != NULL)
  {
    if (strcmp(current->key, key) == 0)
    {
      if (prev == NULL)
      {
        // Node to delete is head of list
        table->buckets[index] = current->next;
      }
      else
      {
        prev->next = current->next;
      }

      free(current->key);
      free(current);
      table->count--;
      return 1; // Successfully deleted
    }
    prev = current;
    current = current->next;
  }

  return 0; // Key not found
}

// Free all allocated memory
void ht_destroy(HashTable *table)
{
  if (!table)
    return;

  for (size_t i = 0; i < table->capacity; i++)
  {
    Node *current = table->buckets[i];
    while (current != NULL)
    {
      Node *temp = current;
      current = current->next;
      free(temp->key);
      free(temp);
    }
  }

  free(table->buckets);
  free(table);
}

int main(void)
{
  HashTable *ht = ht_create(TABLE_SIZE);

  // Insert key-value pairs
  ht_insert(ht, "banana", 75);
  ht_insert(ht, "apple", 150);
  ht_insert(ht, "cherry", 299);

  // Search operations
  int val;
  if (ht_search(ht, "banana", &val))
  {
    printf("Found 'banana': %d cents\n", val);
  }
  else
  {
    printf("'banana' not found\n");
  }

  // Update existing key
  ht_insert(ht, "banana", 85);
  ht_search(ht, "banana", &val);
  printf("Updated 'banana': %d cents\n", val);

  // Delete a key
  if (ht_delete(ht, "apple"))
  {
    printf("Deleted 'apple' successfully.\n");
  }

  // Verify deletion
  if (!ht_search(ht, "apple", NULL))
  {
    printf("'apple' no longer exists in hash table.\n");
  }

  // Clean up memory
  ht_destroy(ht);
  return 0;
}