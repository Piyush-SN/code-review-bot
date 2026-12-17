// Returns the sum of all numbers in the array
function sumArray(numbers) {
  let total = 0;
  // corrected the condition where i < numbers.length now instead of '<='
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total;
}

console.log(sumArray([1, 2, 3]));