// Returns the average of an array of numbers, or 0 for an empty array
function average(numbers) {
  if (numbers.length === 0) return 0;
  const total = numbers.reduce((sum, n) => sum + n, 0);
  return total / numbers.length;
}

console.log(average([2, 4, 6]));