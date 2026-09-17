#include <stdio.h>
#include <stdlib.h>

// Define the node structure
typedef struct Node
{
  int data;
  struct Node *left;
  struct Node *right;
} Node;

// Function to create a new node
Node *createNode(int value)
{
  Node *newNode = (Node *)malloc(sizeof(Node));
  if (newNode == NULL)
  {
    printf("Memory allocation failed!\n");
    exit(1);
  }
  newNode->data = value;
  newNode->left = NULL;
  newNode->right = NULL;
  return newNode;
}

// Function to insert a value into the BST
Node *insert(Node *root, int value)
{
  if (root == NULL)
  {
    return createNode(value);
  }

  if (value < root->data)
  {
    root->left = insert(root->left, value);
  }
  else if (value > root->data)
  {
    root->right = insert(root->right, value);
  }

  return root;
}

// In-order Traversal (Left -> Root -> Right)
void inorderTraversal(Node *root)
{
  if (root != NULL)
  {
    inorderTraversal(root->left);
    printf("%d ", root->data);
    inorderTraversal(root->right);
  }
}

// Function to free allocated memory
void freeTree(Node *root)
{
  if (root != NULL)
  {
    freeTree(root->left);
    freeTree(root->right);
    free(root);
  }
}

int main()
{
  Node *root = NULL;

  // Insert elements
  root = insert(root, 50);
  insert(root, 30);
  insert(root, 20);
  insert(root, 40);
  insert(root, 70);
  insert(root, 60);
  insert(root, 80);

  // Print sorted elements
  printf("In-order traversal: ");
  inorderTraversal(root);
  printf("\n");

  // Clean up memory
  freeTree(root);
  return 0;
}