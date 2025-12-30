```
const sortByProperty = (arr, prop) => {
  return arr.slice().sort((a, b) => {
    if (typeof a[prop] === 'number' && typeof b[prop] === 'number') {
      return a[prop] - b[prop];
    } else {
      return a[prop].localeCompare(b[prop]);
    }
  });
}
```
This function takes two arguments: `arr` which is the array of objects to be sorted, and `prop` which is the property by which the sort should be performed. The function first makes a copy of the original array using `slice()`, then it sorts the copied array using the `sort()` method. The callback function passed to `sort()` compares the values of the specified property in each object and returns -1, 0, or 1 depending on whether the first value is less than, equal to, or greater than the second value. If both values are strings, it uses the `localeCompare()` method to compare them.

Here's an example usage of this function:
```
const arr = [
  { name: 'John', age: 20 },
  { name: 'Alice', age: 30 },
  { name: 'Bob', age: 25 }
];

const sortedArr = sortByProperty(arr, 'age');
console.log(sortedArr); // Output: [{ name: 'Bob', age: 25 }, { name: 'Alice', age: 30 }, { name: 'John', age: 20 }]
```
This will sort the array of objects by the `age` property in ascending order.
