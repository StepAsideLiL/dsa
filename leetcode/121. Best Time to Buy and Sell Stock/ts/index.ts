function maxProfit(prices: number[]): number {
  let buyDay = 0;
  let sellDay = 1;
  let profit = 0;

  while (sellDay < prices.length) {
    if (prices[buyDay] > prices[sellDay]) {
      buyDay = sellDay;
      sellDay++;
    } else {
      if (profit < prices[sellDay] - prices[buyDay]) {
        profit = prices[sellDay] - prices[buyDay];
      }
      sellDay++;
    }
  }

  return profit;
}

console.log(maxProfit([2, 4, 1])); // 2
console.log(maxProfit([2, 1, 2, 1, 0, 1, 2])); // 2
console.log(maxProfit([7, 1, 5, 3, 6, 4])); // 5
console.log(maxProfit([7, 6, 4, 3, 1])); // 0
