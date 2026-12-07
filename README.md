# Run the Economy

A browser game where you play finance minister and central banker for 20 quarters.

Each quarter you set the policy interest rate, tax and government spending. Inflation, unemployment, growth, debt and voter approval respond. Oil spikes, recessions, tech booms, monsoons, banking stress and capital inflows arrive without warning, and each one comes with a short lesson. Voters can throw you out.

**Play:** https://soubhik-theallrounder.github.io/economics-toolkit/

## Features
- 20-quarter campaign with three difficulty levels
- Daily challenge: the same economy for everyone on a given date
- Six random shocks, each with a plain-language lesson
- Advisor hint based on the Taylor rule
- Ranks from Chaos Agent to Master of the Mint, plus achievements and a local best score
- An "Economics lab" tab with calculators: real return, purchasing power, CAGR, doubling time, PPP exchange rate, catch-up time

## Model
A simplified teaching model: IS-style demand gap, Phillips curve, Okun's law, debt dynamics and approval from misery and debt. It is not a forecast of any real economy.

## Tests
```
node test.js
node test_game.js
```

MIT licensed.
